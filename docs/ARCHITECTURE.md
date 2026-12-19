# System Architecture — GreenBlock

## 1. Architectural Style

GreenBlock uses a **modular monolith** architecture split into two deployable applications within a single npm workspaces monorepo, sharing strongly typed contracts via `@greenblock/shared`:

- **`apps/web` (Next.js 16 + React 19):** Server-rendered and client-interactive UI, MapLibre GL maps, design system primitives, and same-origin `/api/*` rewrite proxy to the backend.
- **`apps/api` (NestJS 12 + Express 5):** Single authoritative REST API (`/api/v1/*`), Better Auth authentication server (`/api/auth/*`), Prisma 7 PostgreSQL data access, S3-compatible media orchestration, and reverse geocoding.
- **`packages/shared` (`@greenblock/shared`):** Single source of truth for `UserRole`, `Permission`, `IssueStatus`, `canTransitionIssueStatus`, API response envelopes, and Zod validation schemas.

### Why a Modular Monolith?

- Eliminates distributed transactions, network hops, and service-discovery overhead during hackathon and early production phases.
- Enforces clean domain boundaries via NestJS modules so future MVPs (Cleanup Events, Waste Sorting Games, Civic Impact Ledger) can be added as new modules or extracted later if scale demands.

---

## 2. System Topology & Request Flow

```text
Browser (Next.js Web :3001)
   │
   ├── /api/auth/*  ──(Next.js rewrite / reverse proxy)──▶ NestJS Express (:4000) ─▶ Better Auth (toNodeHandler) ─▶ PostgreSQL
   │
   ├── /api/v1/*    ──(Next.js rewrite / reverse proxy)──▶ NestJS REST API (:4000) ─▶ Guards ─▶ Domain Modules ─▶ Prisma 7 ─▶ PostgreSQL
   │
   └── Direct Upload (Presigned PUT URL) ─────────────────────────────────────────▶ S3-Compatible Object Storage (R2 / MinIO / S3)
```

### Key Integration Decisions

1. **First-Party Cookie Auth via Proxy Rewrites:** `apps/web/next.config.ts` rewrites `/api/auth/:path*` and `/api/v1/:path*` to `API_INTERNAL_URL` (default `http://localhost:4000`). This ensures Better Auth session cookies are first-party on the frontend origin without fragile cross-site `SameSite=None` cookie issues.
2. **Better Auth on NestJS + Express 5:** `apps/api/src/main.ts` initializes NestJS with `{ bodyParser: false }`, mounts `toNodeHandler(authService.auth)` on `/api/auth/*splat` (Express 5 `path-to-regexp@8` wildcard syntax) _before_ registering `express.json()`, ensuring Better Auth reads raw request streams cleanly while NestJS `/api/v1/*` routes keep full JSON body parsing and `ValidationPipe`.
3. **Prisma 7 Driver Adapter:** `PrismaService` uses `@prisma/adapter-pg` + `pg.Pool`, pinned to stable Prisma `7.10.1` (instead of `8.0.0-rc.45`) for verified compatibility with `better-auth@1.7.31`.

---

## 3. Backend Module Boundaries (`apps/api/src/modules/`)

| Module          | Responsibilities                                                                                                                                                                                        | Dependencies                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **`auth`**      | Better Auth instance configuration, PostgreSQL session/account persistence, cookie hardening, role default assignment (`RESIDENT`).                                                                     | `PrismaModule`, `ConfigModule`                                     |
| **`users`**     | Authenticated user profile retrieval (`GET /api/v1/users/me`), account status checks, future role management (`ADMIN`).                                                                                 | `PrismaModule`                                                     |
| **`issues`**    | Complaint categories, idempotent complaint creation (`$transaction`), `My Reports` queries, ownership enforcement (`reporterId === currentUser.id`).                                                    | `PrismaModule`, `LocationsModule`, `MediaModule`, `TrackingModule` |
| **`locations`** | Coordinate bounds validation (`[-90..90]`, `[-180..180]`) and reverse geocoding provider abstraction (Nominatim default, Mapbox/OpenCage configurable).                                                 | `ConfigModule`                                                     |
| **`media`**     | `MediaStorageProvider` abstraction (`S3MediaStorageProvider` via `@aws-sdk/client-s3` + presigner), MIME/size allowlists, user-scoped object keys, upload confirmation, signed read URLs.               | `ConfigModule`, `PrismaModule`                                     |
| **`tracking`**  | Canonical status metadata, resident-safe `IssueStatusHistory` projection (strips `INTERNAL_NOTE` entries from resident responses).                                                                      | `@greenblock/shared`, `PrismaModule`                               |
| **`reviewer`**  | Reviewer-only (`@Roles(REVIEWER, ADMIN)`) triage queue, geospatial filter queries, transactional status transitions (`canTransitionIssueStatus`), resolution proof linking, `ReviewerActivity` logging. | `PrismaModule`, `MediaModule`, `TrackingModule`                    |

---

## 4. API Conventions

- **Base Path:** `/api/v1` (except Better Auth at `/api/auth/*` and liveness/readiness at `/api/v1/health` & `/api/v1/health/ready`).
- **Standard Success Envelope:**
  ```json
  {
    "success": true,
    "data": {},
    "meta": { "requestId": "uuid", "timestamp": "ISO-8601", "pagination": {} }
  }
  ```
- **Standard Error Envelope (`GlobalHttpExceptionFilter`):**
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | INVALID_STATUS_TRANSITION | RATE_LIMITED | INTERNAL_ERROR",
      "message": "Human-readable explanation",
      "details": [{ "field": "description", "message": "..." }]
    },
    "meta": { "requestId": "uuid", "timestamp": "ISO-8601" }
  }
  ```
- **Idempotency:** Complaint creation (`POST /api/v1/issues`) requires an `Idempotency-Key` header enforced by a unique `(reporter_id, idempotency_key)` constraint in PostgreSQL.

---

## 5. Security, Validation & File Upload Architecture

1. **Authentication & Authorization:**
   - Global `SessionAuthGuard` resolves Better Auth sessions on every non-`@Public()` route.
   - Global `RolesGuard` checks `@Roles(...)` metadata; `RESIDENT` users are blocked from all reviewer endpoints and cannot alter status.
   - Resident queries filter strictly by `reporterId = request.user.id` (no IDOR).
2. **Input Validation:**
   - NestJS `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) plus shared Zod schemas from `@greenblock/shared`.
3. **File Upload Security (S3-Compatible Object Storage):**
   - Backend never accepts raw multipart image payloads into API memory.
   - Flow: Client requests presigned upload slot → Backend validates MIME (`image/jpeg`, `image/png`, `image/webp`) and byte size (`<= 10 MiB`), generates server-owned `objectKey` (`reports/<userId>/<uuid>.<ext>` or `resolutions/<userId>/<uuid>.<ext>`), stores `PENDING` `IssueAttachment` → Client PUTs directly to S3 → Client confirms upload → Backend marks `CONFIRMED` and links to issue inside `$transaction`.
   - Object storage bucket remains private; reads use short-lived signed GET URLs. Database enforces `object_key !~* '^https?://'` so arbitrary external URLs cannot be injected.
   - _Alternative documented:_ Cloudinary (`cloudinary@2.12.0`) can be plugged into `MEDIA_STORAGE_PROVIDER` as an alternative adapter using signed upload presets if media transcoding CDN transforms are later preferred over S3/R2.
4. **Rate Limiting & Headers:**
   - `helmet` security headers, strict allowlisted `CORS_ORIGIN` with `credentials: true`, and `@nestjs/throttler` (`120 req/min` default global limit, tighter limits on auth/upload endpoints in Stage 1).
5. **Logging:**
   - `LoggingInterceptor` attaches `X-Request-Id` to every request/response and logs method, path, status, and latency without ever logging cookies, `Authorization` headers, or secrets.

---

## 6. Relationship to Archived Supabase Prototype

The files in `legacy/supabase-prototype/` represent an earlier exploratory shell using Supabase client-side auth and direct RLS tables. In this fresh architectural direction, GreenBlock replaces direct client-to-Supabase database coupling with a NestJS + Prisma + Better Auth backend so complex workflows (state-machine transitions, presigned S3 uploads, geocoding, and future MVPs) are cleanly encapsulated and testable in one backend.

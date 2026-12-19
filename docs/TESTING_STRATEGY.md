# Testing Strategy — GreenBlock

## 1. Testing Pyramid & Tooling

| Workspace             | Framework                                                     | Scope                                                                                                                                                           | Execution                                     |
| --------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **`packages/shared`** | Vitest (`5.1.2`)                                              | Pure domain logic: complaint lifecycle state machine, RBAC permission matrix, Zod validation schemas.                                                           | `npm run test --workspace=@greenblock/shared` |
| **`apps/api`**        | Jest (`30.5.2`) + `ts-jest` (`29.4.15`) + Supertest (`7.3.2`) | Guard behavior (`401`/`403`), global exception filter envelope, DTO validation, module wiring, service invariants, and PostgreSQL integration tests (Stage 1+). | `npm run test --workspace=@greenblock/api`    |
| **`apps/web`**        | Vitest (`5.1.2`) + React Testing Library (`16.3.3`) + `jsdom` | Design system primitives, accessibility attributes (`aria-busy`, `role="alert"`, `role="status"`), lifecycle badge rendering, client API error parsing.         | `npm run test --workspace=@greenblock/web`    |

---

## 2. Critical Security & Reliability Test Cases (Stage 0 → Stage 1)

1. **Lifecycle & RBAC Invariants (Verified in Stage 0):**
   - Residents cannot invoke status transitions or mark a complaint `RESOLVED` (`canTransitionIssueStatus` returns `allowed: false`; `ReviewerService.assertValidTransition` throws `BadRequestException`; `RolesGuard` throws `403 Forbidden`).
   - Transitions cannot skip stages (`REPORTED` → `RESOLVED` fails).
   - Transitioning to `RESOLUTION_SUBMITTED` or `RESOLVED` without confirmed `RESOLUTION_PROOF` fails.
2. **Auth & Guard Boundaries (Verified in Stage 0):**
   - Unauthenticated requests to `/api/v1/users/me` and `/api/v1/reviewer/session` return `401 Unauthorized` with standard `{ success: false, error: { code: "UNAUTHORIZED" } }` envelope.
   - Public `/api/v1/health` returns `200 OK` with `{ success: true }`.
3. **Stage 1 Integration Test Targets (with ephemeral PostgreSQL):**
   - Idempotent `POST /api/v1/issues` with duplicate `Idempotency-Key` returns the original `complaintCode` without creating duplicate rows.
   - Resident A attempting to `GET /api/v1/issues/:id` owned by Resident B receives `404` or `403`.
   - Presigned upload confirmation rejects invalid MIME types, oversized files (`> 10 MiB`), and unowned object keys.

---

## 3. Quality Gates

A stage is considered verified only when all of the following succeed locally/in CI:

- `npx prisma validate` (within `apps/api`)
- `npx prisma generate` (within `apps/api`)
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run build`

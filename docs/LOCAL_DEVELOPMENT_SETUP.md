# Local Development Setup — GreenBlock

This guide covers setting up the GreenBlock runtime infrastructure (PostgreSQL 16, RustFS S3-compatible object storage, NestJS API, and Next.js Web) locally on Windows, macOS, or Linux.

---

## 1. Prerequisites

- **Node.js:** `>=20.19.0` (verified on `v26.4.0` with `npm@11.17.0`)
- **Database & Storage Runtime:** Docker Desktop (includes Docker Compose v2) for PostgreSQL 16 + RustFS.
- **Alternative Database Option (Windows without Docker):** Native **PostgreSQL 16 for Windows** (`winget install PostgreSQL.PostgreSQL.16`) paired with a remote S3-compatible endpoint.

---

## 2. Docker Compose Infrastructure (PostgreSQL 16 + RustFS)

The root [`docker-compose.yml`](../docker-compose.yml) defines:

- **`postgres`** (`postgres:16-alpine`) bound strictly to `127.0.0.1:${POSTGRES_PORT:-5432}:5432` with persistent named volume `greenblock_pgdata` and `pg_isready` health checks.
- **`rustfs`** (`rustfs/rustfs:1.1.0`) bound strictly to `127.0.0.1:${RUSTFS_API_PORT:-9000}:9000` (S3 API) and `127.0.0.1:${RUSTFS_CONSOLE_PORT:-9001}:9001` (RustFS Web Console) with persistent named volume `greenblock_rustfs_data`, `RUSTFS_VOLUMES=/data`, `RUSTFS_CONSOLE_ENABLE=true`, and health checks on `http://127.0.0.1:9000/health` and `http://127.0.0.1:9001/rustfs/console/health`.

### Start, Inspect, Stop, and Restart Services

From the repository root:

```bash
docker compose config
docker compose pull
docker compose up -d
docker compose ps
```

- **PostgreSQL Connection:** `postgresql://postgres:postgres@localhost:5432/greenblock_dev?schema=public`
- **RustFS S3 API Endpoint:** `http://localhost:9000` (path-style S3 access enabled via `S3_FORCE_PATH_STYLE=true`)
- **RustFS Web Console URL:** `http://localhost:9001`

To stop or restart services **without** deleting persistent data volumes:

```bash
docker compose stop
docker compose restart
docker compose down   # stops/removes containers while preserving greenblock_pgdata & greenblock_rustfs_data
```

_(Never run `docker compose down -v` unless you intentionally want to destroy local database and object storage volumes.)_

---

## 3. Environment Configuration

Copy the checked-in templates (never commit `.env` or `.env.local`):

1. **Root (for Docker Compose variables):**
   ```bash
   cp .env.example .env
   ```
2. **Backend (`apps/api/.env`):**
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```
   Set a 32+ character `BETTER_AUTH_SECRET` (e.g., `openssl rand -base64 32`) and confirm `DATABASE_URL` and `S3_*` match your local PostgreSQL and RustFS configuration.
3. **Frontend (`apps/web/.env.local`):**
   ```bash
   cp apps/web/.env.example apps/web/.env.local
   ```
   Keep all secrets strictly in `apps/api/.env`; never place database or S3 secret keys under `NEXT_PUBLIC_*`.

---

## 4. Database Migrations, Seed & Bucket Initialization

From the repository root:

```bash
npm run db:generate
npm run db:validate
npm run db:migrate:deploy
npm run db:seed
npm run db:verify
```

Initialize the private `greenblock-media-dev` S3 bucket and verify S3 round-trip operations (`PutObject` / `GetObject` / `DeleteObject`):

```bash
npm run storage:init
npm run storage:verify
```

---

## 5. Starting the API & Health Verification

Start the NestJS API (`http://localhost:4000`) and Next.js Web (`http://localhost:3001`) in separate terminals:

```bash
npm run dev --workspace=@greenblock/api
npm run dev --workspace=@greenblock/web
```

Verify API liveness and database readiness:

```bash
curl -s http://localhost:4000/api/v1/health
curl -s http://localhost:4000/api/v1/health/ready
```

- **Healthy DB:** `/api/v1/health/ready` returns `200 OK` with `{"success":true,"data":{"status":"ready","database":"connected"}}`.
- **Unavailable DB:** `/api/v1/health` continues returning `200 OK` (liveness), while `/api/v1/health/ready` returns `503 Service Unavailable` with `SERVICE_UNAVAILABLE` and no connection strings or stack traces.

---

## 6. Troubleshooting

- **Docker engine not reachable:** Ensure Docker Desktop is running with the `desktop-linux` WSL 2 context (`docker context ls`).
- **Prisma `P1001` / `ECONNREFUSED`:** Ensure PostgreSQL is listening on `127.0.0.1:5432` and `apps/api/.env` `DATABASE_URL` matches `POSTGRES_*`.
- **`NoSuchBucket` on `storage:verify`:** Run `npm run storage:init` first to create the private `greenblock-media-dev` bucket.
- **`Invalid API environment configuration` on startup:** Ensure `apps/api/.env` exists and `BETTER_AUTH_SECRET` is at least 32 characters.

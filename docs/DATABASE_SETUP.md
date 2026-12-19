# Database Setup & Operations — GreenBlock

## 1. PostgreSQL & Prisma 7 Architecture

GreenBlock uses **PostgreSQL 16** with **Prisma `7.10.1`** and the **`@prisma/adapter-pg`** driver adapter (`pg@8.23.1`).

Unlike Prisma 6, Prisma 7 splits configuration across:

- [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma) — models, enums, indexes, and `datasource db { provider = "postgresql" }` (without inline `url = env(...)`).
- [`apps/api/prisma.config.ts`](../apps/api/prisma.config.ts) — loads `dotenv/config`, points to `prisma/migrations` and `prisma/seed.ts`, and reads `process.env["DATABASE_URL"]`.
- [`apps/api/src/prisma/prisma.service.ts`](../apps/api/src/prisma/prisma.service.ts) — instantiates `pg.Pool` (`connectionTimeoutMillis: 3000`) wrapped in `PrismaPg` and passed to `super({ adapter })`.

---

## 2. Migration Workflow

Initial migration: [`apps/api/prisma/migrations/0001_init/migration.sql`](../apps/api/prisma/migrations/0001_init/migration.sql).

- **Validate schema:** `npm run db:validate`
- **Generate client:** `npm run db:generate`
- **Apply checked-in migrations (non-destructive):** `npm run db:migrate:deploy`
- **Create a new migration during future stages:** `npm run db:migrate:dev -- --name <change_name>`

**Rules:**

- Never run `prisma db push` in place of migrations.
- Never delete, squash, or mutate an already-applied migration; create a new migration for schema changes.

---

## 3. Idempotent Seed Workflow

Seed script: [`apps/api/prisma/seed.ts`](../apps/api/prisma/seed.ts).

Run via:

```bash
npm run db:seed
```

- Uses `prisma.issueCategory.upsert({ where: { slug }, ... })` across the 6 environmental issue categories (`illegal_dumping`, `water_pollution`, `air_odor_smoke`, `blocked_drainage`, `tree_green_cover_damage`, `hazardous_waste`).
- Safe to execute repeatedly without creating duplicates.
- Does **not** seed fake residents, reviewers, admins, or sample complaints.

---

## 4. Database Verification & Integration Tests

- **Schema, constraints, sequence & seed check:**
  ```bash
  npm run db:verify
  ```
  Executes [`apps/api/scripts/verify-db.ts`](../apps/api/scripts/verify-db.ts) to confirm all 10 tables, 7 enums, `complaint_code_seq`, 11+ foreign keys, `CHECK` constraints (`latitude`, `longitude`, `byte_size`, `object_key`), unique constraints (`complaint_code`, `(reporter_id, idempotency_key)`), and all 6 active categories.
- **Unmocked PostgreSQL integration suite:**
  ```bash
  npm run test:integration --workspace=@greenblock/api
  ```
  Executes [`apps/api/test/database.integration.spec.ts`](../apps/api/test/database.integration.spec.ts) against live PostgreSQL.

---

## 5. Backup & Data Preservation

- Local Docker Compose stores PostgreSQL data in the named persistent volume `greenblock_pgdata` (and RustFS object storage in `greenblock_rustfs_data`). Never run `docker compose down -v` unless an intentional clean reset is desired.
- Create logical PostgreSQL backups locally with:
  ```bash
  pg_dump "$DATABASE_URL" > greenblock_backup.sql
  ```

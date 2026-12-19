# GreenBlock

**GreenBlock** is a community sustainability technology platform built to help neighborhoods identify, report, verify, and resolve environmental issues with transparent accountability.

This repository establishes **Stage 0 — Product Foundation, Architecture, and Design System** for GreenBlock as a clean TypeScript monorepo supporting 5–6 interconnected MVPs, starting with **MVP 1: Environmental Issue Reporting**.

---

## Repository Status & Legacy Archive

- **Current branch:** `bhargav` (branched from `main` at `31f8c02`)
- **Archived prototype:** The initial Next.js + Supabase shell prototype and SQL draft (`20261219170500_initial_schema.sql`) from commits `77f1abe` and `31f8c02` are preserved intact under [`legacy/supabase-prototype/`](./legacy/supabase-prototype/) with zero Git history reset.
- **Flutter/Serverpod check:** No Flutter or Serverpod codebase exists in this repository.

---

## Technology Stack (Verified Compatible Versions)

| Layer              | Technology                           | Version                                       | Notes                                                                                                |
| ------------------ | ------------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Frontend**       | Next.js / React                      | `16.5.3` / `19.3.1`                           | App Router, `transpilePackages: ["@greenblock/shared"]`, `/api/*` rewrite proxy                      |
| **Styling & UI**   | Tailwind CSS / Radix UI / shadcn/ui  | `4.3.5` / `1.9.1`                             | `@tailwindcss/postcss`, unified `radix-ui`, CVA, `lucide-react@1.94.0`                               |
| **Motion**         | Motion                               | `15.0.3`                                      | React 19 compatible, `MotionConfig reducedMotion="user"`                                             |
| **Maps**           | MapLibre GL                          | `6.23.0`                                      | Interactive vector maps & pin adjustment (built-in `.d.ts` types)                                    |
| **Backend**        | NestJS (Express 5)                   | `12.7.3`                                      | Modular monolith REST API (`/api/v1/*`) with Helmet, Throttler, ValidationPipe                       |
| **Database & ORM** | PostgreSQL / Prisma ORM              | `7.10.1` (`@prisma/adapter-pg` + `pg@8.23.1`) | Pinned to stable Prisma 7.10.1 (avoiding `8.0.0-rc.45` RC) for Better Auth compatibility             |
| **Authentication** | Better Auth                          | `1.7.31`                                      | Mounted on NestJS `/api/auth/*splat`, PostgreSQL session store, RBAC roles                           |
| **Object Storage** | S3-Compatible (`@aws-sdk/client-s3`) | `3.1194.0`                                    | Presigned PUT uploads & private signed GET reads (RustFS, R2, AWS S3)                                |
| **Language**       | TypeScript                           | `5.9.3`                                       | Strict mode (`strict: true`); pinned `<6.1` for `eslint-config-next`, `typescript-eslint`, `ts-jest` |
| **Testing**        | Jest + Supertest / Vitest + RTL      | `30.5.2` / `5.1.2`                            | Backend integration/unit + shared/frontend unit tests                                                |

---

## Project Structure

```text
GreenBlock/
├── apps/
│   ├── api/                    # NestJS 12 modular monolith + Prisma 7 + Better Auth
│   │   ├── prisma/             # schema.prisma, migrations/0001_init, seed.ts
│   │   └── src/
│   │       ├── common/         # env validation, guards, decorators, filters, logging
│   │       ├── health/         # /api/v1/health & /api/v1/health/ready
│   │       ├── modules/        # auth, users, issues, locations, media, tracking, reviewer
│   │       └── prisma/         # PrismaService (@prisma/adapter-pg)
│   └── web/                    # Next.js 16 + Tailwind v4 + shadcn/ui + MapLibre GL
│       └── src/
│           ├── app/            # App Router pages & global layout/styles
│           ├── components/     # layout/app-shell, ui/*, motion/*, icons/*
│           ├── lib/            # api-client, auth-client, cn utils
│           └── styles/         # tokens.css (CSS custom properties)
├── packages/
│   └── shared/                 # @greenblock/shared: roles, lifecycle state machine, Zod schemas
├── docs/                       # Product, architecture, DB, design system, guidelines, testing
├── legacy/
│   └── supabase-prototype/     # Preserved initial Supabase + Next.js shell prototype
├── package.json                # npm workspaces coordinator
├── tsconfig.base.json          # Strict shared TypeScript compiler configuration
└── .env.example                # Root environment reference
```

---

## Getting Started

1. **Install dependencies** (Node.js `>=20.19.0`, tested on Node `v26.4.0` / npm `11.17.0`):

   ```bash
   npm install
   ```

2. **Start local infrastructure (PostgreSQL 16 + RustFS):**

   ```bash
   docker compose up -d
   ```

   _(See [`docs/LOCAL_DEVELOPMENT_SETUP.md`](./docs/LOCAL_DEVELOPMENT_SETUP.md) for RustFS Console URL `http://localhost:9001`, S3 API `http://localhost:9000`, and restart/shutdown commands.)_

3. **Configure environment files** (never commit `.env` or `.env.local`):
   - Copy `.env.example` to `.env` (for Docker Compose variables).
   - Copy `apps/api/.env.example` to `apps/api/.env` and set `BETTER_AUTH_SECRET`, `DATABASE_URL`, and `S3_*` values.
   - Copy `apps/web/.env.example` to `apps/web/.env.local`.

4. **Generate Prisma client, apply migrations, seed, initialize bucket, and verify runtime:**

   ```bash
   npm run db:generate
   npm run db:validate
   npm run db:migrate:deploy
   npm run db:seed
   npm run db:verify
   npm run storage:init
   npm run storage:verify
   ```

5. **Run verification checks:**

   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run format:check
   npm run build
   ```

6. **Start development servers** (in two terminals):
   ```bash
   npm run dev:api   # NestJS API on http://localhost:4000
   npm run dev:web   # Next.js Web on http://localhost:3001
   ```

---

## Documentation Index

- [`docs/LOCAL_DEVELOPMENT_SETUP.md`](./docs/LOCAL_DEVELOPMENT_SETUP.md) — Docker Compose, local PostgreSQL 16, RustFS, env, and troubleshooting
- [`docs/DATABASE_SETUP.md`](./docs/DATABASE_SETUP.md) — Prisma 7 + `@prisma/adapter-pg`, migrations, seed, verification, and backups

- [`docs/PRODUCT_VISION.md`](./docs/PRODUCT_VISION.md) — Platform mission and 6-MVP modular roadmap
- [`docs/ISSUE_REPORTING_REQUIREMENTS.md`](./docs/ISSUE_REPORTING_REQUIREMENTS.md) — MVP 1 resident, reviewer, and lifecycle requirements
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Modular monolith design, auth, media, geocoding, and API conventions
- [`docs/DATABASE_DESIGN.md`](./docs/DATABASE_DESIGN.md) — PostgreSQL & Prisma schema, ERD, indexes, and constraints
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Color tokens, typography, spacing, components, motion, and states
- [`docs/DEVELOPMENT_GUIDELINES.md`](./docs/DEVELOPMENT_GUIDELINES.md) — Coding standards, strict TypeScript, linting, and security rules
- [`docs/TESTING_STRATEGY.md`](./docs/TESTING_STRATEGY.md) — Test pyramid, RBAC/lifecycle verification, and quality gates

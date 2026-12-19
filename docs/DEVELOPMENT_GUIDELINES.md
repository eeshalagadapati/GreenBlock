# Development Guidelines — GreenBlock

## 1. Monorepo & Workspace Conventions

- Package manager: **npm workspaces** (`apps/*`, `packages/*`).
- Always import shared domain types, role matrices, and lifecycle validators from `@greenblock/shared`—never duplicate status enums or validation rules across `apps/web` and `apps/api`.
- Run workspace scripts from the repository root (`npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`).

---

## 2. TypeScript Strict Mode Rules

All packages extend [`tsconfig.base.json`](../tsconfig.base.json):

- `"strict": true`
- `"noUncheckedIndexedAccess": true`
- `"noImplicitOverride": true`
- `"noFallthroughCasesInSwitch": true`
- Explicit `any` is banned by ESLint (`@typescript-eslint/no-explicit-any: "error"` in `apps/api`).

### Version Pinning Policy

- **TypeScript is pinned to `5.9.3`**: npm `latest` (`7.1.2`) breaks `eslint-config-next@16.5.3` (`<6.1.0`), `typescript-eslint@8.76.0` (`<6.1.0`), and `ts-jest@29.4.15` (`<7`).
- **Prisma is pinned to `7.10.1`**: npm `latest` (`8.0.0-rc.45`) is a release candidate and incompatible with `better-auth@1.7.31` peer dependencies (`^5 || ^6 || ^7`).

---

## 3. Linting, Formatting & Pre-Commit Discipline

- **ESLint:** Flat config per workspace (`packages/shared/eslint.config.mjs`, `apps/api/eslint.config.mjs`, `apps/web/eslint.config.mjs`) integrated with `eslint-config-prettier`.
- **Prettier:** Root `.prettierrc` (`double quotes`, `semicolons`, `printWidth: 100`, `trailingComma: "all"`).
- Verify before every commit:
  1. `npm run typecheck`
  2. `npm run lint`
  3. `npm run test`
  4. `npm run format:check`

---

## 4. Environment Variables & Secrets

- Never commit `.env`, `.env.local`, or credential files (`.gitignore` excludes all `.env*` except `.env.example`).
- Backend environment variables are validated at startup in `apps/api/src/common/config/env.schema.ts`; missing or malformed secrets fail fast before listening.
- Never place backend secrets (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `S3_SECRET_ACCESS_KEY`, geocoding API keys) under `NEXT_PUBLIC_*` in `apps/web`.

---

## 5. Security & Reliability Checklist for Future Stages

- **Authorization:** Every new controller is protected by `SessionAuthGuard` by default. Public endpoints must be explicitly decorated with `@Public()`. Reviewer routes must carry `@Roles(UserRole.REVIEWER, UserRole.ADMIN)`.
- **Ownership:** Resident queries must always filter by `reporterId = user.id`.
- **Transactions & Idempotency:** Multi-table writes must execute inside `prisma.$transaction(...)`. Creation endpoints must honor `Idempotency-Key`.
- **Media:** Only store validated relative `objectKey` paths in `issue_attachments`; issue short-lived presigned URLs for uploads and reads.

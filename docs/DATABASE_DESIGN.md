# Database Design — GreenBlock (PostgreSQL + Prisma 7)

## 1. Design Principles

- **Normalized & Minimal:** Only tables required for Better Auth identity/sessions and MVP 1 Environmental Issue Reporting are included (`users`, `sessions`, `accounts`, `verifications`, `issue_categories`, `environmental_issues`, `issue_locations`, `issue_attachments`, `issue_status_history`, `reviewer_activities`).
- **Database-Enforced Integrity:** Primary keys are UUIDs; critical invariants (coordinate bounds, upload byte limits, relative object keys, unique idempotency keys, unique complaint codes) are enforced via PostgreSQL `CHECK` and `UNIQUE` constraints in [`apps/api/prisma/migrations/0001_init/migration.sql`](../apps/api/prisma/migrations/0001_init/migration.sql).
- **RBAC Without Table Bloat:** User roles (`RESIDENT`, `REVIEWER`, `ADMIN`) live on `users.role` (`UserRole` enum), paired with the explicit permission matrix in `packages/shared/src/roles.ts`. This avoids unnecessary join tables until custom multi-tenant roles are needed.
- **No Authority Assignment Columns:** Per product constraints, `environmental_issues` intentionally omits assignee/authority routing columns.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ sessions : "has"
    users ||--o{ accounts : "authenticates via"
    users ||--o{ environmental_issues : "reports"
    users ||--o{ issue_attachments : "uploads"
    users ||--o{ issue_status_history : "transitions"
    users ||--o{ reviewer_activities : "performs"
    issue_categories ||--o{ environmental_issues : "classifies"
    environmental_issues ||--|| issue_locations : "located at"
    environmental_issues ||--o{ issue_attachments : "evidenced by"
    environmental_issues ||--o{ issue_status_history : "tracks"
    environmental_issues ||--o{ reviewer_activities : "audited by"
```

---

## 3. Table Specifications

### Identity & Better Auth Tables

- **`users`**: `id` (UUID PK), `name`, `email` (unique), `email_verified`, `image`, `role` (`UserRole`, default `RESIDENT`), `status` (`AccountStatus`, default `ACTIVE`), `neighborhood`, `created_at`, `updated_at`.
  - Index: `(role, status)`.
- **`sessions`**: `id` (UUID PK), `expires_at`, `token` (unique), `ip_address`, `user_agent`, `user_id` (FK → `users.id`, `ON DELETE CASCADE`).
  - Index: `(user_id)`.
- **`accounts`**: `id` (UUID PK), `account_id`, `provider_id`, `user_id` (FK → `users.id`, `ON DELETE CASCADE`), OAuth/password fields.
  - Unique: `(provider_id, account_id)`, Index: `(user_id)`.
- **`verifications`**: `id` (UUID PK), `identifier`, `value`, `expires_at`.
  - Index: `(identifier)`.

### Environmental Issue Reporting Tables

- **`issue_categories`**:
  - `id` (UUID PK), `slug` (unique, `VarChar(64)`), `name` (unique, `VarChar(80)`), `description`, `icon_key`, `sort_order`, `is_active`, `created_at`, `updated_at`.
  - Index: `(is_active, sort_order)`.
- **`environmental_issues`**:
  - `id` (UUID PK), `complaint_code` (unique, `VarChar(24)` e.g. `GB-2026-000001` backed by PostgreSQL sequence `complaint_code_seq`), `reporter_id` (FK → `users.id`, `ON DELETE RESTRICT`), `category_id` (FK → `issue_categories.id`, `ON DELETE RESTRICT`), `title` (`VarChar(160)`), `description` (`Text`), `status` (`IssueStatus`, default `REPORTED`), `idempotency_key` (`VarChar(128)`), `submitted_at`, `acknowledged_at`, `resolved_at`, `closed_at`, `created_at`, `updated_at`.
  - Unique: `(reporter_id, idempotency_key)` for duplicate-safe retries.
  - Indexes: `(reporter_id, created_at DESC)`, `(status, created_at DESC)`, `(category_id)`.
- **`issue_locations`** (1:1 with `environmental_issues`):
  - `id` (UUID PK), `issue_id` (unique FK → `environmental_issues.id`, `ON DELETE CASCADE`), `latitude` (`DOUBLE PRECISION`), `longitude` (`DOUBLE PRECISION`), `accuracy_meters`, `location_source` (`GPS | MANUAL_PIN | GPS_CORRECTED`), `formatted_address`, `street`, `neighborhood`, `city`, `postal_code`, `country_code`, `geocoding_provider`, `was_manually_adjusted` (Boolean).
  - Constraints: `latitude BETWEEN -90 AND 90`, `longitude BETWEEN -180 AND 180`.
  - Indexes: `(latitude, longitude)`, `(city, neighborhood)`.
- **`issue_attachments`**:
  - `id` (UUID PK), `issue_id` (nullable FK → `environmental_issues.id`, `ON DELETE CASCADE`, linked on submission or resolution upload), `uploaded_by_id` (FK → `users.id`, `ON DELETE RESTRICT`), `kind` (`EVIDENCE | RESOLUTION_PROOF`), `storage_provider`, `object_key` (unique `VarChar(512)`), `mime_type`, `byte_size`, `width`, `height`, `sha256_checksum`, `caption`, `upload_status` (`PENDING | CONFIRMED | REJECTED`), `created_at`.
  - Constraints: `byte_size > 0 AND byte_size <= 10485760`, `object_key !~* '^https?://'`.
  - Indexes: `(issue_id, kind)`, `(uploaded_by_id, upload_status)`.
- **`issue_status_history`** (append-only lifecycle audit):
  - `id` (UUID PK), `issue_id` (FK → `environmental_issues.id`, `ON DELETE CASCADE`), `actor_id` (FK → `users.id`, `ON DELETE RESTRICT`), `from_status` (nullable `IssueStatus`), `to_status` (`IssueStatus`), `note` (`Text`), `created_at`.
  - Indexes: `(issue_id, created_at ASC)`, `(actor_id)`.
- **`reviewer_activities`** (reviewer operational ledger):
  - `id` (UUID PK), `issue_id` (FK → `environmental_issues.id`, `ON DELETE CASCADE`), `reviewer_id` (FK → `users.id`, `ON DELETE RESTRICT`), `action_type` (`STATUS_TRANSITION | INTERNAL_NOTE | PUBLIC_UPDATE | RESOLUTION_EVIDENCE_ADDED`), `summary`, `metadata` (`JSONB`), `created_at`.
  - Indexes: `(issue_id, created_at DESC)`, `(reviewer_id, created_at DESC)`.

---

## 4. Data Ownership & Transaction Boundaries

1. **Ownership:** Residents may create `EnvironmentalIssue` records with `reporterId = session.user.id` and may only attach `IssueAttachment` rows where `uploadedById === session.user.id` and `uploadStatus === CONFIRMED`.
2. **Complaint Creation Transaction (`prisma.$transaction`):**
   - Check `(reporterId, idempotencyKey)` for existing submission; return existing record if found.
   - Generate `complaintCode` using `nextval('complaint_code_seq')`.
   - Insert `EnvironmentalIssue`, `IssueLocation`, link `IssueAttachment` rows, and insert initial `IssueStatusHistory` (`fromStatus: null`, `toStatus: REPORTED`) atomically.
3. **Reviewer Transition Transaction (`prisma.$transaction`):**
   - Lock/read current issue and verify `canTransitionIssueStatus(current, target, actor.role, hasResolutionEvidence)`.
   - Update `environmental_issues.status` and lifecycle timestamps (`acknowledgedAt`, `resolvedAt`, `closedAt`).
   - Append `IssueStatusHistory` and `ReviewerActivity` in the same transaction.

---

## 5. Migrations & Legacy Comparison

- Schema & migrations live in `apps/api/prisma/schema.prisma` and `apps/api/prisma/migrations/`.
- Prisma 7 uses `apps/api/prisma.config.ts` and `@prisma/adapter-pg` for runtime connectivity.
- The earlier Supabase SQL draft (`legacy/supabase-prototype/supabase/migrations/20261219170500_initial_schema.sql`) included gamification, cleanup events, and reward tables deferred to MVPs 2–4; those will be introduced via incremental Prisma migrations in later stages.

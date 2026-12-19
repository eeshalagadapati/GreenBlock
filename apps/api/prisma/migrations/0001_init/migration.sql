-- GreenBlock Stage 0 Initial PostgreSQL Migration
-- Covers Better Auth identity/session tables + MVP 1 Environmental Issue Reporting.

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('RESIDENT', 'REVIEWER', 'ADMIN');
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "IssueStatus" AS ENUM ('REPORTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLUTION_SUBMITTED', 'RESOLVED', 'CLOSED');
CREATE TYPE "LocationSource" AS ENUM ('GPS', 'MANUAL_PIN', 'GPS_CORRECTED');
CREATE TYPE "AttachmentKind" AS ENUM ('EVIDENCE', 'RESOLUTION_PROOF');
CREATE TYPE "UploadStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED');
CREATE TYPE "ReviewerActionType" AS ENUM ('STATUS_TRANSITION', 'INTERNAL_NOTE', 'PUBLIC_UPDATE', 'RESOLUTION_EVIDENCE_ADDED');

-- Sequence for human-readable unique complaint IDs (e.g. GB-2026-000001)
CREATE SEQUENCE "complaint_code_seq" START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "image" VARCHAR(500),
    "role" "UserRole" NOT NULL DEFAULT 'RESIDENT',
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "neighborhood" VARCHAR(120),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(512),
    "user_id" UUID NOT NULL,
    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "accounts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "account_id" VARCHAR(255) NOT NULL,
    "provider_id" VARCHAR(64) NOT NULL,
    "user_id" UUID NOT NULL,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "id_token" TEXT,
    "access_token_expires_at" TIMESTAMPTZ(6),
    "refresh_token_expires_at" TIMESTAMPTZ(6),
    "scope" VARCHAR(500),
    "password" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "verifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "identifier" VARCHAR(255) NOT NULL,
    "value" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "verifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "issue_categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" VARCHAR(64) NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "description" VARCHAR(300),
    "icon_key" VARCHAR(48) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "issue_categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "environmental_issues" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "complaint_code" VARCHAR(24) NOT NULL,
    "reporter_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT NOT NULL,
    "status" "IssueStatus" NOT NULL DEFAULT 'REPORTED',
    "idempotency_key" VARCHAR(128),
    "submitted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledged_at" TIMESTAMPTZ(6),
    "resolved_at" TIMESTAMPTZ(6),
    "closed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "environmental_issues_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "issue_locations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "issue_id" UUID NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracy_meters" DOUBLE PRECISION,
    "location_source" "LocationSource" NOT NULL,
    "formatted_address" VARCHAR(500),
    "street" VARCHAR(200),
    "neighborhood" VARCHAR(160),
    "city" VARCHAR(120),
    "postal_code" VARCHAR(32),
    "country_code" VARCHAR(8),
    "geocoding_provider" VARCHAR(48),
    "was_manually_adjusted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "issue_locations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "issue_locations_latitude_check" CHECK ("latitude" BETWEEN -90 AND 90),
    CONSTRAINT "issue_locations_longitude_check" CHECK ("longitude" BETWEEN -180 AND 180)
);

CREATE TABLE "issue_attachments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "issue_id" UUID,
    "uploaded_by_id" UUID NOT NULL,
    "kind" "AttachmentKind" NOT NULL DEFAULT 'EVIDENCE',
    "storage_provider" VARCHAR(32) NOT NULL,
    "object_key" VARCHAR(512) NOT NULL,
    "mime_type" VARCHAR(64) NOT NULL,
    "byte_size" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "sha256_checksum" VARCHAR(64),
    "caption" VARCHAR(240),
    "upload_status" "UploadStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "issue_attachments_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "issue_attachments_byte_size_check" CHECK ("byte_size" > 0 AND "byte_size" <= 10485760),
    CONSTRAINT "issue_attachments_object_key_not_url_check" CHECK ("object_key" !~* '^https?://')
);

CREATE TABLE "issue_status_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "issue_id" UUID NOT NULL,
    "actor_id" UUID NOT NULL,
    "from_status" "IssueStatus",
    "to_status" "IssueStatus" NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "issue_status_history_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "reviewer_activities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "issue_id" UUID NOT NULL,
    "reviewer_id" UUID NOT NULL,
    "action_type" "ReviewerActionType" NOT NULL,
    "summary" VARCHAR(500) NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reviewer_activities_pkey" PRIMARY KEY ("id")
);

-- Indexes & Uniques
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_role_status_idx" ON "users"("role", "status");

CREATE UNIQUE INDEX "sessions_token_key" ON "sessions"("token");
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");

CREATE INDEX "accounts_user_id_idx" ON "accounts"("user_id");
CREATE UNIQUE INDEX "accounts_provider_id_account_id_key" ON "accounts"("provider_id", "account_id");

CREATE INDEX "verifications_identifier_idx" ON "verifications"("identifier");

CREATE UNIQUE INDEX "issue_categories_slug_key" ON "issue_categories"("slug");
CREATE UNIQUE INDEX "issue_categories_name_key" ON "issue_categories"("name");
CREATE INDEX "issue_categories_is_active_sort_order_idx" ON "issue_categories"("is_active", "sort_order");

CREATE UNIQUE INDEX "environmental_issues_complaint_code_key" ON "environmental_issues"("complaint_code");
CREATE INDEX "environmental_issues_reporter_id_created_at_idx" ON "environmental_issues"("reporter_id", "created_at" DESC);
CREATE INDEX "environmental_issues_status_created_at_idx" ON "environmental_issues"("status", "created_at" DESC);
CREATE INDEX "environmental_issues_category_id_idx" ON "environmental_issues"("category_id");
CREATE UNIQUE INDEX "environmental_issues_reporter_id_idempotency_key_key" ON "environmental_issues"("reporter_id", "idempotency_key");

CREATE UNIQUE INDEX "issue_locations_issue_id_key" ON "issue_locations"("issue_id");
CREATE INDEX "issue_locations_latitude_longitude_idx" ON "issue_locations"("latitude", "longitude");
CREATE INDEX "issue_locations_city_neighborhood_idx" ON "issue_locations"("city", "neighborhood");

CREATE UNIQUE INDEX "issue_attachments_object_key_key" ON "issue_attachments"("object_key");
CREATE INDEX "issue_attachments_issue_id_kind_idx" ON "issue_attachments"("issue_id", "kind");
CREATE INDEX "issue_attachments_uploaded_by_id_upload_status_idx" ON "issue_attachments"("uploaded_by_id", "upload_status");

CREATE INDEX "issue_status_history_issue_id_created_at_idx" ON "issue_status_history"("issue_id", "created_at" ASC);
CREATE INDEX "issue_status_history_actor_id_idx" ON "issue_status_history"("actor_id");

CREATE INDEX "reviewer_activities_issue_id_created_at_idx" ON "reviewer_activities"("issue_id", "created_at" DESC);
CREATE INDEX "reviewer_activities_reviewer_id_created_at_idx" ON "reviewer_activities"("reviewer_id", "created_at" DESC);

-- ForeignKeys
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "environmental_issues" ADD CONSTRAINT "environmental_issues_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "environmental_issues" ADD CONSTRAINT "environmental_issues_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "issue_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "issue_locations" ADD CONSTRAINT "issue_locations_issue_id_fkey" FOREIGN KEY ("issue_id") REFERENCES "environmental_issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "issue_attachments" ADD CONSTRAINT "issue_attachments_issue_id_fkey" FOREIGN KEY ("issue_id") REFERENCES "environmental_issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "issue_attachments" ADD CONSTRAINT "issue_attachments_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "issue_status_history" ADD CONSTRAINT "issue_status_history_issue_id_fkey" FOREIGN KEY ("issue_id") REFERENCES "environmental_issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "issue_status_history" ADD CONSTRAINT "issue_status_history_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "reviewer_activities" ADD CONSTRAINT "reviewer_activities_issue_id_fkey" FOREIGN KEY ("issue_id") REFERENCES "environmental_issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "reviewer_activities" ADD CONSTRAINT "reviewer_activities_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

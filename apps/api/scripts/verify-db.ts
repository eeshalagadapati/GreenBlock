import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const EXPECTED_TABLES = [
  "users",
  "sessions",
  "accounts",
  "verifications",
  "issue_categories",
  "environmental_issues",
  "issue_locations",
  "issue_attachments",
  "issue_status_history",
  "reviewer_activities",
] as const;

const EXPECTED_ENUMS = [
  "UserRole",
  "AccountStatus",
  "IssueStatus",
  "LocationSource",
  "AttachmentKind",
  "UploadStatus",
  "ReviewerActionType",
] as const;

const EXPECTED_CONSTRAINTS = [
  "environmental_issues_complaint_code_key",
  "environmental_issues_reporter_id_idempotency_key_key",
  "issue_locations_latitude_check",
  "issue_locations_longitude_check",
  "issue_attachments_byte_size_check",
  "issue_attachments_object_key_not_url_check",
] as const;

const EXPECTED_CATEGORY_SLUGS = [
  "illegal_dumping",
  "water_pollution",
  "air_odor_smoke",
  "blocked_drainage",
  "tree_green_cover_damage",
  "hazardous_waste",
] as const;

async function main(): Promise<void> {
  const connectionString = process.env["DATABASE_URL"];
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set before running db:verify.");
  }

  const pool = new Pool({ connectionString, connectionTimeoutMillis: 3000 });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$queryRaw`SELECT 1`;

    const tables = await pool.query<{ tablename: string }>(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
    );
    const tableSet = new Set(tables.rows.map((r) => r.tablename));
    for (const table of EXPECTED_TABLES) {
      if (!tableSet.has(table)) {
        throw new Error(`Missing expected table: ${table}`);
      }
    }

    const enums = await pool.query<{ typname: string }>(
      `SELECT t.typname FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace WHERE n.nspname = 'public' AND t.typtype = 'e'`,
    );
    const enumSet = new Set(enums.rows.map((r) => r.typname));
    for (const enumName of EXPECTED_ENUMS) {
      if (!enumSet.has(enumName)) {
        throw new Error(`Missing expected enum: ${enumName}`);
      }
    }

    const sequences = await pool.query<{ relname: string }>(
      `SELECT relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relkind = 'S'`,
    );
    const seqSet = new Set(sequences.rows.map((r) => r.relname));
    if (!seqSet.has("complaint_code_seq")) {
      throw new Error("Missing expected sequence: complaint_code_seq");
    }

    const constraints = await pool.query<{ conname: string }>(
      `SELECT conname FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace WHERE n.nspname = 'public'`,
    );
    const indexes = await pool.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`,
    );
    const constraintAndIndexSet = new Set([
      ...constraints.rows.map((r) => r.conname),
      ...indexes.rows.map((r) => r.indexname),
    ]);
    for (const item of EXPECTED_CONSTRAINTS) {
      if (!constraintAndIndexSet.has(item)) {
        throw new Error(`Missing expected constraint/index: ${item}`);
      }
    }

    const fkCount = await pool.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace WHERE n.nspname = 'public' AND c.contype = 'f'`,
    );
    const totalFks = Number(fkCount.rows[0]?.count ?? "0");
    if (totalFks < 11) {
      throw new Error(`Expected at least 11 foreign keys, found ${totalFks}.`);
    }

    const categories = await prisma.issueCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true },
    });
    const categorySlugs = new Set(categories.map((c) => c.slug));
    for (const slug of EXPECTED_CATEGORY_SLUGS) {
      if (!categorySlugs.has(slug)) {
        throw new Error(`Missing seeded issue category: ${slug}`);
      }
    }

    console.info(
      `Database verification passed: ${EXPECTED_TABLES.length} tables, ${EXPECTED_ENUMS.length} enums, ${totalFks} FKs, complaint_code_seq, ${EXPECTED_CONSTRAINTS.length} integrity constraints, and ${categories.length} seeded categories verified.`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown verification error";
  console.error(`Database verification failed: ${message}`);
  process.exit(1);
});

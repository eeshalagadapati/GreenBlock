import "dotenv/config";

process.env["NODE_ENV"] = "test";
process.env["PORT"] ??= "4000";
process.env["DATABASE_URL"] ??=
  "postgresql://postgres:postgres@localhost:5432/greenblock_dev?schema=public";
process.env["BETTER_AUTH_SECRET"] ??= "test-secret-minimum-32-characters-long-12345";
process.env["BETTER_AUTH_URL"] ??= "http://localhost:4000";

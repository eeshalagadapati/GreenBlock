import "dotenv/config";
import { UserRole } from "@greenblock/shared";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

async function main(): Promise<void> {
  const [, , emailArg, roleArg] = process.argv;
  if (!emailArg || !roleArg) {
    throw new Error("Usage: tsx scripts/set-user-role.ts <email> <RESIDENT|REVIEWER|ADMIN>");
  }

  const normalizedRole = roleArg.toUpperCase();
  if (
    normalizedRole !== UserRole.RESIDENT &&
    normalizedRole !== UserRole.REVIEWER &&
    normalizedRole !== UserRole.ADMIN
  ) {
    throw new Error(`Invalid role "${roleArg}". Must be RESIDENT, REVIEWER, or ADMIN.`);
  }

  const connectionString = process.env["DATABASE_URL"];
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const updated = await prisma.user.update({
      where: { email: emailArg.trim().toLowerCase() },
      data: { role: normalizedRole },
      select: { id: true, email: true, name: true, role: true },
    });
    console.info(`Updated role for ${updated.email} (${updated.name}) to ${updated.role}.`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Failed to update user role: ${message}`);
  process.exit(1);
});

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const DEFAULT_CATEGORIES = [
  {
    slug: "illegal_dumping",
    name: "Illegal Dumping",
    description: "Uncollected construction debris, bulk waste, or unauthorized dumping sites.",
    iconKey: "trash-2",
    sortOrder: 1,
  },
  {
    slug: "water_pollution",
    name: "Water Pollution",
    description: "Chemical runoff, sewage discharge, oil sheen, or contaminated water bodies.",
    iconKey: "droplets",
    sortOrder: 2,
  },
  {
    slug: "air_odor_smoke",
    name: "Air, Smoke & Odor",
    description: "Open waste burning, industrial smoke plumes, or persistent toxic odors.",
    iconKey: "wind",
    sortOrder: 3,
  },
  {
    slug: "blocked_drainage",
    name: "Blocked Drainage",
    description: "Clogged storm drains, plastic-choked culverts, or stagnant floodwater hazards.",
    iconKey: "waves",
    sortOrder: 4,
  },
  {
    slug: "tree_green_cover_damage",
    name: "Tree & Green Cover Damage",
    description: "Unauthorized tree felling, damaged street canopy, or degraded park vegetation.",
    iconKey: "trees",
    sortOrder: 5,
  },
  {
    slug: "hazardous_waste",
    name: "Hazardous & E-Waste",
    description: "Improperly discarded batteries, medical waste, chemicals, or electronics.",
    iconKey: "alert-triangle",
    sortOrder: 6,
  },
] as const;

async function main(): Promise<void> {
  const connectionString = process.env["DATABASE_URL"];
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set before running the Prisma seed script.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    for (const category of DEFAULT_CATEGORIES) {
      await prisma.issueCategory.upsert({
        where: { slug: category.slug },
        update: {
          name: category.name,
          description: category.description,
          iconKey: category.iconKey,
          sortOrder: category.sortOrder,
          isActive: true,
        },
        create: category,
      });
    }
    console.info(`Seeded ${DEFAULT_CATEGORIES.length} environmental issue categories.`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});

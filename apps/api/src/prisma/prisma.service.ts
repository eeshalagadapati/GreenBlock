import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import type { ApiEnv } from "../common/config/env.schema";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: Pool;

  constructor(configService: ConfigService<ApiEnv, true>) {
    const connectionString = configService.get("DATABASE_URL", { infer: true });
    const pool = new Pool({
      connectionString,
      connectionTimeoutMillis: 3000,
    });
    const adapter = new PrismaPg(pool);
    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit(): Promise<void> {
    if (process.env["NODE_ENV"] === "test") {
      return;
    }
    try {
      await this.$connect();
    } catch {
      // Allow the API process to boot so /api/v1/health (liveness) and /api/v1/health/ready (503) remain inspectable.
      this.logger.warn(
        "Initial PostgreSQL connection failed; readiness endpoint will return 503 until database is reachable.",
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    await this.pool.end();
  }

  async ping(): Promise<boolean> {
    await this.$queryRaw`SELECT 1`;
    return true;
  }
}

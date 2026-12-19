import "dotenv/config";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

/**
 * Unmocked PostgreSQL integration test suite.
 * Requires a live PostgreSQL database with 0001_init applied and seeded.
 * Execute via: npm run test:integration --workspace=@greenblock/api
 */
describe("PostgreSQL Runtime Integration", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
    prisma = moduleRef.get(PrismaService);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("verifies real database readiness via GET /api/v1/health/ready", async () => {
    const res = await request(app.getHttpServer()).get("/api/v1/health/ready").expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ready");
    expect(res.body.data.database).toBe("connected");
  });

  it("verifies seeded issue categories via GET /api/v1/issues/categories", async () => {
    const res = await request(app.getHttpServer()).get("/api/v1/issues/categories").expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(6);
  });

  it("verifies complaint_code_seq exists in PostgreSQL", async () => {
    const rows = await prisma.$queryRaw<Array<{ relname: string }>>`
      SELECT relname FROM pg_class
      WHERE relname = 'complaint_code_seq' AND relkind = 'S'
    `;
    expect(rows.length).toBe(1);
  });
});

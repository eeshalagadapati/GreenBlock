import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { IssueStatus, UserRole } from "@greenblock/shared";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { AuthService } from "../src/modules/auth/auth.service";
import { ReviewerService } from "../src/modules/reviewer/reviewer.service";
import { PrismaService } from "../src/prisma/prisma.service";

describe("GreenBlock API Foundation", () => {
  let app: INestApplication;
  let reviewerService: ReviewerService;
  const mockGetSession = jest.fn();
  const mockPing = jest.fn();

  beforeAll(async () => {
    const mockPrisma = {
      ping: mockPing,
      issueCategory: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      $connect: jest.fn(),
      $disconnect: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .overrideProvider(AuthService)
      .useValue({
        auth: {
          api: {
            getSession: mockGetSession,
          },
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
    reviewerService = moduleRef.get(ReviewerService);
  });

  beforeEach(() => {
    mockGetSession.mockReset();
    mockGetSession.mockResolvedValue(null);
    mockPing.mockReset();
    mockPing.mockResolvedValue(true);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("exposes public health liveness endpoint with standard envelope", async () => {
    const res = await request(app.getHttpServer()).get("/api/v1/health").expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });

  it("reports healthy readiness when database ping succeeds", async () => {
    const res = await request(app.getHttpServer()).get("/api/v1/health/ready").expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ready");
    expect(res.body.data.database).toBe("connected");
  });

  it("returns 503 SERVICE_UNAVAILABLE without leaking credentials when database is unreachable", async () => {
    mockPing.mockRejectedValueOnce(
      new Error("connect ECONNREFUSED postgresql://postgres:secret@localhost:5432/greenblock_dev"),
    );

    const res = await request(app.getHttpServer()).get("/api/v1/health/ready").expect(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("SERVICE_UNAVAILABLE");
    expect(res.body.error.message).toBe("Database readiness check failed.");
    expect(JSON.stringify(res.body)).not.toContain("postgresql://");
    expect(JSON.stringify(res.body)).not.toContain("secret");
  });

  it("blocks unauthenticated access to protected user endpoints", async () => {
    const res = await request(app.getHttpServer()).get("/api/v1/users/me").expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("blocks resident users from accessing reviewer endpoints (403 Forbidden)", async () => {
    mockGetSession.mockResolvedValueOnce({
      user: {
        id: "user-resident-1",
        email: "resident@greenblock.local",
        name: "Maya Patel",
        role: UserRole.RESIDENT,
      },
      session: {
        id: "session-1",
      },
    });

    const res = await request(app.getHttpServer()).get("/api/v1/reviewer/session").expect(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("allows reviewer users to access reviewer capability session", async () => {
    mockGetSession.mockResolvedValueOnce({
      user: {
        id: "user-reviewer-1",
        email: "reviewer@greenblock.local",
        name: "Alex Rivera",
        role: UserRole.REVIEWER,
      },
      session: {
        id: "session-2",
      },
    });

    const res = await request(app.getHttpServer()).get("/api/v1/reviewer/session").expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.role).toBe(UserRole.REVIEWER);
    expect(res.body.data.canMarkResolved).toBe(true);
  });

  it("rejects resident status transitions in ReviewerService", () => {
    expect(() =>
      reviewerService.assertValidTransition(
        IssueStatus.IN_PROGRESS,
        IssueStatus.RESOLVED,
        UserRole.RESIDENT,
        true,
      ),
    ).toThrow();
  });
});

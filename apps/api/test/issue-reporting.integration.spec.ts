import "dotenv/config";
import { randomUUID } from "node:crypto";
import { ValidationPipe, type INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import {
  AttachmentKind,
  IssueStatus,
  LocationSource,
  ReviewerActionType,
  UserRole,
} from "@greenblock/shared";
import { toNodeHandler } from "better-auth/node";
import express, { type Express } from "express";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { AuthService } from "../src/modules/auth/auth.service";
import { PrismaService } from "../src/prisma/prisma.service";

/**
 * Full end-to-end integration test against live PostgreSQL 16 + RustFS S3 storage.
 * Cleans up only records created during this test run.
 */
describe("Environmental Issue Reporting End-to-End Integration", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const testRunId = randomUUID().slice(0, 8);
  const residentAEmail = `resident-a-${testRunId}@greenblock.test`;
  const residentBEmail = `resident-b-${testRunId}@greenblock.test`;
  const reviewerEmail = `reviewer-${testRunId}@greenblock.test`;
  const password = "GreenBlockTestPassword123!";

  let residentACookie = "";
  let residentBCookie = "";
  let reviewerCookie = "";
  const createdUserIds: string[] = [];
  const createdIssueIds: string[] = [];

  async function signUpAndGetCookie(
    email: string,
    name: string,
  ): Promise<{
    cookie: string;
    userId: string;
  }> {
    const res = await request(app.getHttpServer())
      .post("/api/auth/sign-up/email")
      .set("Origin", "http://localhost:3001")
      .send({ email, name, password })
      .expect(200);

    const setCookie = res.headers["set-cookie"];
    const cookieHeader = Array.isArray(setCookie)
      ? setCookie.map((c) => c.split(";")[0]).join("; ")
      : "";
    const userId = res.body?.user?.id as string;
    if (!cookieHeader || !userId) {
      throw new Error(`Failed to obtain session cookie/userId for ${email}`);
    }
    createdUserIds.push(userId);
    return { cookie: cookieHeader, userId };
  }

  async function uploadAndConfirmPhoto(
    cookie: string,
    kind: AttachmentKind,
  ): Promise<{ id: string; readUrl: string }> {
    const pngBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    );

    const presignRes = await request(app.getHttpServer())
      .post("/api/v1/media/presign")
      .set("Cookie", cookie)
      .send({
        kind,
        mimeType: "image/png",
        byteSize: pngBytes.length,
        filename: "evidence.png",
      })
      .expect(201);

    const { attachmentId, uploadUrl, requiredHeaders } = presignRes.body.data;
    const putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": requiredHeaders["Content-Type"] },
      body: pngBytes,
    });
    expect(putRes.ok).toBe(true);

    const confirmRes = await request(app.getHttpServer())
      .post(`/api/v1/media/${attachmentId}/confirm`)
      .set("Cookie", cookie)
      .send({ width: 1, height: 1 })
      .expect(201);

    return {
      id: confirmRes.body.data.id,
      readUrl: confirmRes.body.data.readUrl,
    };
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication({ bodyParser: false });
    const authService = app.get(AuthService);
    const expressApp = app.getHttpAdapter().getInstance() as Express;
    expressApp.all("/api/auth/*splat", toNodeHandler(authService.auth));
    app.use(express.json({ limit: "1mb" }));
    app.use(express.urlencoded({ extended: true, limit: "1mb" }));
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    prisma = moduleRef.get(PrismaService);

    const a = await signUpAndGetCookie(residentAEmail, "Resident Alpha");
    residentACookie = a.cookie;

    const b = await signUpAndGetCookie(residentBEmail, "Resident Beta");
    residentBCookie = b.cookie;

    const r = await signUpAndGetCookie(reviewerEmail, "Reviewer One");
    reviewerCookie = r.cookie;
    await prisma.user.update({
      where: { id: r.userId },
      data: { role: UserRole.REVIEWER },
    });
  });

  afterAll(async () => {
    if (prisma) {
      if (createdIssueIds.length > 0) {
        await prisma.environmentalIssue.deleteMany({
          where: { id: { in: createdIssueIds } },
        });
      }
      if (createdUserIds.length > 0) {
        await prisma.issueAttachment.deleteMany({
          where: { uploadedById: { in: createdUserIds } },
        });
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
    }
    if (app) {
      await app.close();
    }
  });

  it("executes the complete resident submission, idempotency, ownership, and reviewer resolution lifecycle", async () => {
    // 1. Fetch seeded categories
    const catRes = await request(app.getHttpServer()).get("/api/v1/issues/categories").expect(200);
    expect(catRes.body.data.length).toBe(6);
    const categoryId = catRes.body.data[0].id as string;

    // 2. Residents cannot request RESOLUTION_PROOF upload slots
    await request(app.getHttpServer())
      .post("/api/v1/media/presign")
      .set("Cookie", residentACookie)
      .send({
        kind: AttachmentKind.RESOLUTION_PROOF,
        mimeType: "image/png",
        byteSize: 128,
        filename: "proof.png",
      })
      .expect(403);

    // 3. Upload and confirm real evidence photo in RustFS
    const evidence = await uploadAndConfirmPhoto(residentACookie, AttachmentKind.EVIDENCE);
    const fetchSigned = await fetch(evidence.readUrl);
    expect(fetchSigned.ok).toBe(true);

    // 4. Reject creation without Idempotency-Key
    const issuePayload = {
      categoryId,
      title: `Illegal dumping near creek ${testRunId}`,
      description: "Large pile of discarded concrete and plastic waste blocking storm drainage.",
      location: {
        latitude: 37.774929,
        longitude: -122.419416,
        accuracyMeters: 12.5,
        locationSource: LocationSource.GPS_CORRECTED,
        formattedAddress: "410 Maple Ave, District 2",
        city: "San Francisco",
        wasManuallyAdjusted: true,
      },
      attachmentIds: [evidence.id],
    };

    await request(app.getHttpServer())
      .post("/api/v1/issues")
      .set("Cookie", residentACookie)
      .send(issuePayload)
      .expect(400);

    // 5. Submit idempotently and verify unique complaintCode
    const idempotencyKey = randomUUID();
    const createRes = await request(app.getHttpServer())
      .post("/api/v1/issues")
      .set("Cookie", residentACookie)
      .set("Idempotency-Key", idempotencyKey)
      .send(issuePayload)
      .expect(201);

    const createdIssue = createRes.body.data;
    createdIssueIds.push(createdIssue.id);
    expect(createdIssue.complaintCode).toMatch(/^GB-\d{4}-\d{6}$/);
    expect(createdIssue.status).toBe(IssueStatus.REPORTED);
    expect(createdIssue.attachments.length).toBe(1);
    expect(createdIssue.statusHistory.length).toBe(1);

    // 6. Replay with same Idempotency-Key returns same complaint without creating duplicate
    const replayRes = await request(app.getHttpServer())
      .post("/api/v1/issues")
      .set("Cookie", residentACookie)
      .set("Idempotency-Key", idempotencyKey)
      .send(issuePayload)
      .expect(200);
    expect(replayRes.body.data.id).toBe(createdIssue.id);
    expect(replayRes.body.data.complaintCode).toBe(createdIssue.complaintCode);

    // 7. Resident ownership checks & My Reports pagination/search
    const mineRes = await request(app.getHttpServer())
      .get(`/api/v1/issues/mine?search=${encodeURIComponent(createdIssue.complaintCode)}`)
      .set("Cookie", residentACookie)
      .expect(200);
    expect(mineRes.body.data.items.length).toBe(1);

    await request(app.getHttpServer())
      .get(`/api/v1/issues/${createdIssue.id}`)
      .set("Cookie", residentBCookie)
      .expect(403);

    // 8. Resident cannot access reviewer queue or transition status
    await request(app.getHttpServer())
      .get("/api/v1/reviewer/issues")
      .set("Cookie", residentACookie)
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", residentACookie)
      .send({ toStatus: IssueStatus.RESOLVED })
      .expect(403);

    // 9. Reviewer searches & filters queue
    const revQueueRes = await request(app.getHttpServer())
      .get(
        `/api/v1/reviewer/issues?search=${encodeURIComponent(createdIssue.complaintCode)}&status=REPORTED&categoryId=${categoryId}`,
      )
      .set("Cookie", reviewerCookie)
      .expect(200);
    expect(revQueueRes.body.data.items.length).toBe(1);
    expect(revQueueRes.body.data.statusCounts[IssueStatus.REPORTED]).toBeGreaterThanOrEqual(1);

    // 10. Reviewer cannot skip lifecycle stages
    const skipRes = await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({ toStatus: IssueStatus.RESOLVED })
      .expect(400);
    expect(skipRes.body.error.code).toBe("INVALID_STATUS_TRANSITION");

    // 11. Reviewer acknowledges and moves to In Progress
    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({ toStatus: IssueStatus.ACKNOWLEDGED, note: "Verified field coordinates." })
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({ toStatus: IssueStatus.IN_PROGRESS, note: "Cleanup crew scheduled." })
      .expect(200);

    // 12. Resolution Submitted requires resolution proof
    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({ toStatus: IssueStatus.RESOLUTION_SUBMITTED })
      .expect(400);

    // 13. Upload resolution proof, transition through Resolved -> Closed, and post notes
    const proof = await uploadAndConfirmPhoto(reviewerCookie, AttachmentKind.RESOLUTION_PROOF);

    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({
        toStatus: IssueStatus.RESOLUTION_SUBMITTED,
        note: "Site cleared and drain unobstructed.",
        resolutionAttachmentIds: [proof.id],
      })
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({ toStatus: IssueStatus.RESOLVED, note: "Resolution confirmed." })
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/reviewer/issues/${createdIssue.id}/status`)
      .set("Cookie", reviewerCookie)
      .send({ toStatus: IssueStatus.CLOSED, note: "Complaint closed." })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/reviewer/issues/${createdIssue.id}/notes`)
      .set("Cookie", reviewerCookie)
      .send({
        actionType: ReviewerActionType.INTERNAL_NOTE,
        note: "Internal QA signoff complete.",
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/reviewer/issues/${createdIssue.id}/notes`)
      .set("Cookie", reviewerCookie)
      .send({
        actionType: ReviewerActionType.PUBLIC_UPDATE,
        note: "Thank you for reporting—drainage channel is now clear.",
      })
      .expect(201);

    // 14. Resident fetches final tracking detail: sees all 6 transitions, public update, resolution proof, and NO internal notes
    const residentFinal = await request(app.getHttpServer())
      .get(`/api/v1/issues/${createdIssue.id}`)
      .set("Cookie", residentACookie)
      .expect(200);

    const detail = residentFinal.body.data;
    expect(detail.status).toBe(IssueStatus.CLOSED);
    expect(detail.statusHistory.length).toBe(6);
    expect(detail.attachments.length).toBe(2);
    expect(detail.internalActivities).toBeUndefined();
    expect(detail.reporter.email).toBeUndefined();
    expect(
      detail.publicUpdates.some((u: { summary: string }) =>
        u.summary.includes("drainage channel is now clear"),
      ),
    ).toBe(true);
  });
});

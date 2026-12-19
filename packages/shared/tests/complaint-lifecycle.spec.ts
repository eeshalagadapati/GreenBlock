import { describe, expect, it } from "vitest";
import {
  ALLOWED_STATUS_TRANSITIONS,
  AttachmentKind,
  canTransitionIssueStatus,
  coordinatesSchema,
  createIssueSchema,
  deriveIssueTitleFromDescription,
  hasPermission,
  issueListQuerySchema,
  IssueStatus,
  LocationSource,
  MAX_IMAGE_SIZE_BYTES,
  Permission,
  requestMediaUploadSchema,
  UserRole,
} from "../src";

describe("complaint lifecycle state machine", () => {
  it("prevents residents from changing status or marking complaints resolved", () => {
    const attempt = canTransitionIssueStatus(
      IssueStatus.RESOLUTION_SUBMITTED,
      IssueStatus.RESOLVED,
      UserRole.RESIDENT,
      true,
    );
    expect(attempt.allowed).toBe(false);
    expect(attempt.reason).toContain("Residents cannot");
  });

  it("requires resolution evidence before moving to RESOLUTION_SUBMITTED or RESOLVED", () => {
    const withoutEvidence = canTransitionIssueStatus(
      IssueStatus.IN_PROGRESS,
      IssueStatus.RESOLUTION_SUBMITTED,
      UserRole.REVIEWER,
      false,
    );
    expect(withoutEvidence.allowed).toBe(false);

    const withEvidence = canTransitionIssueStatus(
      IssueStatus.IN_PROGRESS,
      IssueStatus.RESOLUTION_SUBMITTED,
      UserRole.REVIEWER,
      true,
    );
    expect(withEvidence.allowed).toBe(true);
  });

  it("blocks skipping lifecycle steps", () => {
    const skipAttempt = canTransitionIssueStatus(
      IssueStatus.REPORTED,
      IssueStatus.RESOLVED,
      UserRole.REVIEWER,
      true,
    );
    expect(skipAttempt.allowed).toBe(false);
  });

  it("follows the exact 6-state forward sequence", () => {
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.REPORTED]).toEqual([IssueStatus.ACKNOWLEDGED]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.ACKNOWLEDGED]).toEqual([IssueStatus.IN_PROGRESS]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.IN_PROGRESS]).toEqual([
      IssueStatus.RESOLUTION_SUBMITTED,
    ]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.RESOLUTION_SUBMITTED]).toEqual([
      IssueStatus.RESOLVED,
      IssueStatus.IN_PROGRESS,
    ]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.RESOLVED]).toEqual([IssueStatus.CLOSED]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.CLOSED]).toEqual([]);
  });
});

describe("role-based permission matrix", () => {
  it("restricts resident permissions to own issues", () => {
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_CREATE)).toBe(true);
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_READ_OWN)).toBe(true);
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_UPDATE_STATUS)).toBe(false);
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_READ_ALL)).toBe(false);
  });

  it("grants reviewers triage and resolution permissions without role management", () => {
    expect(hasPermission(UserRole.REVIEWER, Permission.ISSUE_READ_ALL)).toBe(true);
    expect(hasPermission(UserRole.REVIEWER, Permission.ISSUE_UPDATE_STATUS)).toBe(true);
    expect(hasPermission(UserRole.REVIEWER, Permission.USER_MANAGE_ROLES)).toBe(false);
  });
});

describe("shared validation schemas", () => {
  it("rejects out-of-range latitude and longitude coordinates", () => {
    expect(coordinatesSchema.safeParse({ latitude: 95, longitude: 10 }).success).toBe(false);
    expect(coordinatesSchema.safeParse({ latitude: 12.97, longitude: 181 }).success).toBe(false);
    expect(coordinatesSchema.safeParse({ latitude: 12.97, longitude: 77.59 }).success).toBe(true);
  });

  it("validates image upload MIME types and 10 MiB cap", () => {
    expect(
      requestMediaUploadSchema.safeParse({
        kind: AttachmentKind.EVIDENCE,
        mimeType: "image/jpeg",
        byteSize: 1024,
        filename: "photo.jpg",
      }).success,
    ).toBe(true);

    expect(
      requestMediaUploadSchema.safeParse({
        kind: AttachmentKind.EVIDENCE,
        mimeType: "application/pdf",
        byteSize: 1024,
        filename: "doc.pdf",
      }).success,
    ).toBe(false);

    expect(
      requestMediaUploadSchema.safeParse({
        kind: AttachmentKind.EVIDENCE,
        mimeType: "image/png",
        byteSize: MAX_IMAGE_SIZE_BYTES + 1,
        filename: "huge.png",
      }).success,
    ).toBe(false);
  });

  it("requires valid category, description length, location, and at least one attachment", () => {
    const valid = createIssueSchema.safeParse({
      categoryId: "11111111-1111-4111-8111-111111111111",
      title: "Blocked storm drain on Maple Ave",
      description: "Plastic bottles and construction silt are blocking the culvert after rain.",
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
        locationSource: LocationSource.GPS_CORRECTED,
        wasManuallyAdjusted: true,
      },
      attachmentIds: ["22222222-2222-4222-8222-222222222222"],
    });
    expect(valid.success).toBe(true);

    const missingAttachment = createIssueSchema.safeParse({
      categoryId: "11111111-1111-4111-8111-111111111111",
      title: "Valid title",
      description: "Sufficiently long description of environmental problem.",
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
        locationSource: LocationSource.MANUAL_PIN,
        wasManuallyAdjusted: true,
      },
      attachmentIds: [],
    });
    expect(missingAttachment.success).toBe(false);

    const withoutTitle = createIssueSchema.safeParse({
      categoryId: "11111111-1111-4111-8111-111111111111",
      description: "Overflowing garbage bags dumped next to the neighborhood park gate.",
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
        locationSource: LocationSource.GPS,
        wasManuallyAdjusted: false,
      },
      attachmentIds: ["22222222-2222-4222-8222-222222222222"],
    });
    expect(withoutTitle.success).toBe(true);
    expect(
      deriveIssueTitleFromDescription(
        "  Overflowing garbage\n  bags dumped beside   Maple Ave storm drain. ",
      ),
    ).toBe("Overflowing garbage bags dumped beside Maple Ave storm drain.");
  });

  it("applies default pagination and sorting in issueListQuerySchema", () => {
    const parsed = issueListQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(10);
    expect(parsed.sortBy).toBe("submittedAt");
    expect(parsed.sortOrder).toBe("desc");
  });
});

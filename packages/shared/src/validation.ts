import { z } from "zod";
import { IssueStatus } from "./complaint-lifecycle";

export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MiB
export const MAX_ATTACHMENTS_PER_REPORT = 5;

export const LocationSource = {
  GPS: "GPS",
  MANUAL_PIN: "MANUAL_PIN",
  GPS_CORRECTED: "GPS_CORRECTED",
} as const;
export type LocationSource = (typeof LocationSource)[keyof typeof LocationSource];

export const AttachmentKind = {
  EVIDENCE: "EVIDENCE",
  RESOLUTION_PROOF: "RESOLUTION_PROOF",
} as const;
export type AttachmentKind = (typeof AttachmentKind)[keyof typeof AttachmentKind];

export const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().positive().max(50000).optional(),
});

export const createIssueLocationSchema = coordinatesSchema.extend({
  locationSource: z.enum([
    LocationSource.GPS,
    LocationSource.MANUAL_PIN,
    LocationSource.GPS_CORRECTED,
  ]),
  formattedAddress: z.string().trim().min(1).max(500).optional(),
  street: z.string().trim().max(200).optional(),
  neighborhood: z.string().trim().max(160).optional(),
  city: z.string().trim().max(120).optional(),
  postalCode: z.string().trim().max(32).optional(),
  countryCode: z.string().trim().min(2).max(8).optional(),
  wasManuallyAdjusted: z.boolean().default(false),
});

export const createIssueSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().min(20).max(4000),
  location: createIssueLocationSchema,
  attachmentIds: z.array(z.string().uuid()).min(1).max(MAX_ATTACHMENTS_PER_REPORT),
});

export const updateIssueStatusSchema = z.object({
  toStatus: z.enum([
    IssueStatus.REPORTED,
    IssueStatus.ACKNOWLEDGED,
    IssueStatus.IN_PROGRESS,
    IssueStatus.RESOLUTION_SUBMITTED,
    IssueStatus.RESOLVED,
    IssueStatus.CLOSED,
  ]),
  note: z.string().trim().min(3).max(2000).optional(),
  resolutionAttachmentIds: z.array(z.string().uuid()).max(MAX_ATTACHMENTS_PER_REPORT).optional(),
});

export const requestMediaUploadSchema = z.object({
  kind: z.enum([AttachmentKind.EVIDENCE, AttachmentKind.RESOLUTION_PROOF]),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  byteSize: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES),
  filename: z.string().trim().min(1).max(180),
});

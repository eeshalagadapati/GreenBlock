import type { IssueStatus } from "./complaint-lifecycle";
import type { AttachmentKind, LocationSource, ReviewerActionType } from "./validation";

export const ApiErrorCode = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  INVALID_STATUS_TRANSITION: "INVALID_STATUS_TRANSITION",
  RATE_LIMITED: "RATE_LIMITED",
  MEDIA_UPLOAD_INVALID: "MEDIA_UPLOAD_INVALID",
  GEOCODING_UNAVAILABLE: "GEOCODING_UNAVAILABLE",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];

export interface ApiResponseMeta {
  readonly requestId: string;
  readonly timestamp: string;
}

export interface PaginationMeta {
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

export interface ApiSuccessResponse<T> {
  readonly success: true;
  readonly data: T;
  readonly meta: ApiResponseMeta & {
    readonly pagination?: PaginationMeta;
  };
}

export interface ApiErrorDetail {
  readonly field?: string;
  readonly message: string;
}

export interface ApiErrorResponse {
  readonly success: false;
  readonly error: {
    readonly code: ApiErrorCode;
    readonly message: string;
    readonly details?: readonly ApiErrorDetail[];
  };
  readonly meta: ApiResponseMeta;
}

// ============================================================================
// MVP 1: Environmental Issue Reporting DTO Contracts
// ============================================================================

export interface IssueCategoryDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string | null;
  readonly iconKey: string;
  readonly sortOrder: number;
}

export interface IssueLocationDto {
  readonly latitude: number;
  readonly longitude: number;
  readonly accuracyMeters: number | null;
  readonly locationSource: LocationSource;
  readonly formattedAddress: string | null;
  readonly street: string | null;
  readonly neighborhood: string | null;
  readonly city: string | null;
  readonly postalCode: string | null;
  readonly countryCode: string | null;
  readonly geocodingProvider: string | null;
  readonly wasManuallyAdjusted: boolean;
}

export interface IssueAttachmentDto {
  readonly id: string;
  readonly kind: AttachmentKind;
  readonly mimeType: string;
  readonly byteSize: number;
  readonly width: number | null;
  readonly height: number | null;
  readonly caption: string | null;
  readonly readUrl: string | null;
  readonly createdAt: string;
}

export interface IssueStatusHistoryDto {
  readonly id: string;
  readonly fromStatus: IssueStatus | null;
  readonly toStatus: IssueStatus;
  readonly note: string | null;
  readonly actorName: string;
  readonly actorRole: string;
  readonly createdAt: string;
}

export interface ReviewerActivityDto {
  readonly id: string;
  readonly actionType: ReviewerActionType;
  readonly summary: string;
  readonly reviewerName: string;
  readonly createdAt: string;
}

export interface IssueSummaryDto {
  readonly id: string;
  readonly complaintCode: string;
  readonly title: string;
  readonly status: IssueStatus;
  readonly category: IssueCategoryDto;
  readonly location: {
    readonly latitude: number;
    readonly longitude: number;
    readonly formattedAddress: string | null;
    readonly city: string | null;
    readonly neighborhood: string | null;
    readonly wasManuallyAdjusted: boolean;
  } | null;
  readonly attachmentCount: number;
  readonly resolutionAttachmentCount: number;
  readonly latestUpdate?: {
    readonly summary: string;
    readonly actorName: string;
    readonly createdAt: string;
  } | null;
  readonly reporter?: {
    readonly id: string;
    readonly name: string;
    readonly neighborhood: string | null;
  };
  readonly submittedAt: string;
  readonly updatedAt: string;
}

export interface IssueDetailDto {
  readonly id: string;
  readonly complaintCode: string;
  readonly title: string;
  readonly description: string;
  readonly status: IssueStatus;
  readonly category: IssueCategoryDto;
  readonly location: IssueLocationDto | null;
  readonly attachments: readonly IssueAttachmentDto[];
  readonly statusHistory: readonly IssueStatusHistoryDto[];
  readonly publicUpdates: readonly ReviewerActivityDto[];
  readonly internalActivities?: readonly ReviewerActivityDto[];
  readonly reporter: {
    readonly id: string;
    readonly name: string;
    readonly email?: string;
    readonly neighborhood: string | null;
  };
  readonly submittedAt: string;
  readonly acknowledgedAt: string | null;
  readonly resolvedAt: string | null;
  readonly closedAt: string | null;
  readonly updatedAt: string;
}

export interface PaginatedIssuesResult {
  readonly items: readonly IssueSummaryDto[];
  readonly pagination: PaginationMeta;
  readonly statusCounts?: Record<IssueStatus, number>;
}

export interface PresignedUploadResponse {
  readonly attachmentId: string;
  readonly objectKey: string;
  readonly uploadUrl: string;
  readonly expiresAt: string;
  readonly requiredHeaders: {
    readonly "Content-Type": string;
  };
}

export interface ConfirmedMediaResponse {
  readonly id: string;
  readonly kind: AttachmentKind;
  readonly mimeType: string;
  readonly byteSize: number;
  readonly width: number | null;
  readonly height: number | null;
  readonly caption: string | null;
  readonly readUrl: string;
  readonly createdAt: string;
}

export interface ReverseGeocodeResponse {
  readonly available: boolean;
  readonly formattedAddress: string | null;
  readonly street: string | null;
  readonly locality: string | null;
  readonly neighborhood: string | null;
  readonly city: string | null;
  readonly subdistrict: string | null;
  readonly district: string | null;
  readonly state: string | null;
  readonly country: string | null;
  readonly postalCode: string | null;
  readonly countryCode: string | null;
  readonly provider: string;
}

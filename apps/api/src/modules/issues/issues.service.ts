import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  ApiErrorCode,
  AttachmentKind,
  type CreateIssueInput,
  deriveIssueTitleFromDescription,
  type IssueDetailDto,
  type IssueListQueryInput,
  IssueStatus,
  type PaginatedIssuesResult,
  UserRole,
} from "@greenblock/shared";
import { type Prisma, UploadStatus } from "@prisma/client";
import type { AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { PrismaService } from "../../prisma/prisma.service";
import { MediaService } from "../media/media.service";
import {
  ISSUE_DETAIL_INCLUDE,
  ISSUE_SUMMARY_INCLUDE,
  TrackingService,
} from "../tracking/tracking.service";

@Injectable()
export class IssuesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: MediaService,
    private readonly trackingService: TrackingService,
  ) {}

  async listActiveCategories() {
    return this.prisma.issueCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        iconKey: true,
        sortOrder: true,
      },
    });
  }

  async createIssue(
    user: AuthenticatedUser,
    input: CreateIssueInput,
    idempotencyKey?: string,
  ): Promise<{ issue: IssueDetailDto; idempotentReplay: boolean }> {
    const normalizedKey = idempotencyKey?.trim();
    if (!normalizedKey || normalizedKey.length < 8 || normalizedKey.length > 128) {
      throw new BadRequestException({
        code: ApiErrorCode.VALIDATION_ERROR,
        message: "Idempotency-Key header (8-128 characters) is required to submit a complaint.",
      });
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.environmentalIssue.findUnique({
        where: {
          reporterId_idempotencyKey: {
            reporterId: user.id,
            idempotencyKey: normalizedKey,
          },
        },
        include: ISSUE_DETAIL_INCLUDE,
      });

      if (existing) {
        return { record: existing, idempotentReplay: true };
      }

      const category = await tx.issueCategory.findFirst({
        where: { id: input.categoryId, isActive: true },
      });
      if (!category) {
        throw new BadRequestException({
          code: ApiErrorCode.VALIDATION_ERROR,
          message: "Selected environmental issue category is invalid or inactive.",
        });
      }

      const uniqueAttachmentIds = [...new Set(input.attachmentIds)];
      const attachments = await tx.issueAttachment.findMany({
        where: {
          id: { in: uniqueAttachmentIds },
          uploadedById: user.id,
          kind: AttachmentKind.EVIDENCE,
          uploadStatus: UploadStatus.CONFIRMED,
          issueId: null,
        },
      });

      if (attachments.length !== uniqueAttachmentIds.length) {
        throw new BadRequestException({
          code: ApiErrorCode.MEDIA_UPLOAD_INVALID,
          message:
            "One or more attachments are missing, unconfirmed, unowned, or already attached to another report.",
        });
      }

      const seqRows = await tx.$queryRaw<Array<{ seq: string }>>`
        SELECT nextval('complaint_code_seq')::text AS seq
      `;
      const seqNum = seqRows[0]?.seq ?? "1";
      const year = new Date().getUTCFullYear();
      const complaintCode = `GB-${year}-${seqNum.padStart(6, "0")}`;

      const resolvedTitle =
        input.title && input.title.trim().length >= 5
          ? input.title.trim()
          : deriveIssueTitleFromDescription(input.description);

      const created = await tx.environmentalIssue.create({
        data: {
          complaintCode,
          reporterId: user.id,
          categoryId: category.id,
          title: resolvedTitle,
          description: input.description,
          status: IssueStatus.REPORTED,
          idempotencyKey: normalizedKey,
          location: {
            create: {
              latitude: input.location.latitude,
              longitude: input.location.longitude,
              accuracyMeters: input.location.accuracyMeters ?? null,
              locationSource: input.location.locationSource,
              formattedAddress: input.location.formattedAddress ?? null,
              street: input.location.street ?? null,
              neighborhood: input.location.neighborhood ?? null,
              city: input.location.city ?? null,
              postalCode: input.location.postalCode ?? null,
              countryCode: input.location.countryCode ?? null,
              geocodingProvider: input.location.geocodingProvider ?? null,
              wasManuallyAdjusted: input.location.wasManuallyAdjusted,
            },
          },
          statusHistory: {
            create: {
              actorId: user.id,
              fromStatus: null,
              toStatus: IssueStatus.REPORTED,
              note: "Environmental issue submitted by resident.",
            },
          },
        },
      });

      await tx.issueAttachment.updateMany({
        where: { id: { in: uniqueAttachmentIds } },
        data: { issueId: created.id },
      });

      const fullRecord = await tx.environmentalIssue.findUniqueOrThrow({
        where: { id: created.id },
        include: ISSUE_DETAIL_INCLUDE,
      });

      return { record: fullRecord, idempotentReplay: false };
    });

    const dto = await this.trackingService.toDetailDto(result.record, {
      includeInternal: false,
      signReadUrl: (key) => this.mediaService.getSignedReadUrl(key),
    });

    return {
      issue: dto,
      idempotentReplay: result.idempotentReplay,
    };
  }

  async listMyIssues(
    user: AuthenticatedUser,
    query: IssueListQueryInput,
  ): Promise<PaginatedIssuesResult> {
    const where: Prisma.EnvironmentalIssueWhereInput = {
      reporterId: user.id,
      ...(query.status ? { status: query.status } : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.search
        ? {
            OR: [
              { complaintCode: { contains: query.search, mode: "insensitive" } },
              { title: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const skip = (query.page - 1) * query.pageSize;
    const orderBy: Prisma.EnvironmentalIssueOrderByWithRelationInput = {
      [query.sortBy]: query.sortOrder,
    };

    const [totalItems, records] = await this.prisma.$transaction([
      this.prisma.environmentalIssue.count({ where }),
      this.prisma.environmentalIssue.findMany({
        where,
        include: ISSUE_SUMMARY_INCLUDE,
        orderBy,
        skip,
        take: query.pageSize,
      }),
    ]);

    return {
      items: records.map((record) => this.trackingService.toSummaryDto(record, false)),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / query.pageSize)),
      },
    };
  }

  async getIssueDetailForUser(user: AuthenticatedUser, issueId: string): Promise<IssueDetailDto> {
    const record = await this.prisma.environmentalIssue.findUnique({
      where: { id: issueId },
      include: ISSUE_DETAIL_INCLUDE,
    });

    if (!record) {
      throw new NotFoundException("Complaint not found.");
    }

    const isReviewerOrAdmin = user.role === UserRole.REVIEWER || user.role === UserRole.ADMIN;

    if (!isReviewerOrAdmin && record.reporterId !== user.id) {
      throw new ForbiddenException("You do not have permission to view this complaint.");
    }

    return this.trackingService.toDetailDto(record, {
      includeInternal: isReviewerOrAdmin,
      signReadUrl: (key) => this.mediaService.getSignedReadUrl(key),
    });
  }
}

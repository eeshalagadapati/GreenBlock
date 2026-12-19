import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import {
  type AddReviewerNoteInput,
  ApiErrorCode,
  AttachmentKind,
  canTransitionIssueStatus,
  ISSUE_STATUS_META,
  ISSUE_STATUS_ORDER,
  type IssueDetailDto,
  type IssueListQueryInput,
  IssueStatus,
  type PaginatedIssuesResult,
  ReviewerActionType,
  type UpdateIssueStatusInput,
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
export class ReviewerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: MediaService,
    private readonly trackingService: TrackingService,
  ) {}

  assertValidTransition(
    fromStatus: IssueStatus,
    toStatus: IssueStatus,
    actorRole: UserRole,
    hasResolutionEvidence: boolean,
  ): void {
    const check = canTransitionIssueStatus(fromStatus, toStatus, actorRole, hasResolutionEvidence);
    if (!check.allowed) {
      throw new BadRequestException({
        code: ApiErrorCode.INVALID_STATUS_TRANSITION,
        message: check.reason ?? "Invalid complaint status transition.",
      });
    }
  }

  async listIssues(query: IssueListQueryInput): Promise<PaginatedIssuesResult> {
    const dateFilter: Prisma.DateTimeFilter | undefined =
      query.dateFrom || query.dateTo
        ? {
            ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
            ...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
          }
        : undefined;

    const where: Prisma.EnvironmentalIssueWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(dateFilter ? { submittedAt: dateFilter } : {}),
      ...(query.search
        ? {
            OR: [
              { complaintCode: { contains: query.search, mode: "insensitive" } },
              { title: { contains: query.search, mode: "insensitive" } },
              {
                location: {
                  is: {
                    formattedAddress: { contains: query.search, mode: "insensitive" },
                  },
                },
              },
              {
                location: {
                  is: {
                    city: { contains: query.search, mode: "insensitive" },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const skip = (query.page - 1) * query.pageSize;
    const orderBy: Prisma.EnvironmentalIssueOrderByWithRelationInput = {
      [query.sortBy]: query.sortOrder,
    };

    const [totalItems, records, groupedCounts] = await this.prisma.$transaction([
      this.prisma.environmentalIssue.count({ where }),
      this.prisma.environmentalIssue.findMany({
        where,
        include: ISSUE_SUMMARY_INCLUDE,
        orderBy,
        skip,
        take: query.pageSize,
      }),
      this.prisma.environmentalIssue.groupBy({
        by: ["status"],
        orderBy: { status: "asc" },
        _count: { _all: true },
      }),
    ]);

    const statusCounts = ISSUE_STATUS_ORDER.reduce<Record<IssueStatus, number>>(
      (acc, st) => {
        acc[st] = 0;
        return acc;
      },
      {} as Record<IssueStatus, number>,
    );

    for (const row of groupedCounts) {
      const countValue =
        typeof row._count === "object" && row._count !== null ? (row._count._all ?? 0) : 0;
      statusCounts[row.status] = countValue;
    }

    return {
      items: records.map((record) => this.trackingService.toSummaryDto(record, true)),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / query.pageSize)),
      },
      statusCounts,
    };
  }

  async getIssueDetail(issueId: string): Promise<IssueDetailDto> {
    const record = await this.prisma.environmentalIssue.findUnique({
      where: { id: issueId },
      include: ISSUE_DETAIL_INCLUDE,
    });

    if (!record) {
      throw new NotFoundException("Complaint not found.");
    }

    return this.trackingService.toDetailDto(record, {
      includeInternal: true,
      signReadUrl: (key) => this.mediaService.getSignedReadUrl(key),
    });
  }

  async transitionStatus(
    reviewer: AuthenticatedUser,
    issueId: string,
    input: UpdateIssueStatusInput,
  ): Promise<IssueDetailDto> {
    const updatedRecord = await this.prisma.$transaction(async (tx) => {
      const issue = await tx.environmentalIssue.findUnique({
        where: { id: issueId },
        include: {
          attachments: {
            where: {
              kind: AttachmentKind.RESOLUTION_PROOF,
              uploadStatus: UploadStatus.CONFIRMED,
            },
            select: { id: true },
          },
        },
      });

      if (!issue) {
        throw new NotFoundException("Complaint not found.");
      }

      const newProofIds = [...new Set(input.resolutionAttachmentIds ?? [])];
      if (newProofIds.length > 0) {
        const validNewProofs = await tx.issueAttachment.findMany({
          where: {
            id: { in: newProofIds },
            uploadedById: reviewer.id,
            kind: AttachmentKind.RESOLUTION_PROOF,
            uploadStatus: UploadStatus.CONFIRMED,
            OR: [{ issueId: null }, { issueId: issue.id }],
          },
          select: { id: true },
        });

        if (validNewProofs.length !== newProofIds.length) {
          throw new BadRequestException({
            code: ApiErrorCode.MEDIA_UPLOAD_INVALID,
            message:
              "One or more resolution proof attachments are missing, unconfirmed, or belong to another report.",
          });
        }
      }

      const totalProofCount = issue.attachments.length + newProofIds.length;
      this.assertValidTransition(issue.status, input.toStatus, reviewer.role, totalProofCount > 0);

      if (newProofIds.length > 0) {
        await tx.issueAttachment.updateMany({
          where: { id: { in: newProofIds } },
          data: { issueId: issue.id },
        });
      }

      const now = new Date();
      await tx.environmentalIssue.update({
        where: { id: issue.id },
        data: {
          status: input.toStatus,
          ...(input.toStatus === IssueStatus.ACKNOWLEDGED && !issue.acknowledgedAt
            ? { acknowledgedAt: now }
            : {}),
          ...(input.toStatus === IssueStatus.RESOLVED ? { resolvedAt: now } : {}),
          ...(input.toStatus === IssueStatus.CLOSED ? { closedAt: now } : {}),
        },
      });

      const targetMeta = ISSUE_STATUS_META[input.toStatus];
      const transitionNote = input.note ?? `Status updated to ${targetMeta.label}.`;

      await tx.issueStatusHistory.create({
        data: {
          issueId: issue.id,
          actorId: reviewer.id,
          fromStatus: issue.status,
          toStatus: input.toStatus,
          note: transitionNote,
        },
      });

      await tx.reviewerActivity.create({
        data: {
          issueId: issue.id,
          reviewerId: reviewer.id,
          actionType: ReviewerActionType.STATUS_TRANSITION,
          summary: `${ISSUE_STATUS_META[issue.status].label} → ${targetMeta.label}: ${transitionNote}`,
          metadata: {
            fromStatus: issue.status,
            toStatus: input.toStatus,
          },
        },
      });

      if (newProofIds.length > 0) {
        await tx.reviewerActivity.create({
          data: {
            issueId: issue.id,
            reviewerId: reviewer.id,
            actionType: ReviewerActionType.RESOLUTION_EVIDENCE_ADDED,
            summary: `Attached ${newProofIds.length} resolution evidence photo${
              newProofIds.length === 1 ? "" : "s"
            }.`,
            metadata: {
              attachmentIds: newProofIds,
            },
          },
        });
      }

      return tx.environmentalIssue.findUniqueOrThrow({
        where: { id: issue.id },
        include: ISSUE_DETAIL_INCLUDE,
      });
    });

    return this.trackingService.toDetailDto(updatedRecord, {
      includeInternal: true,
      signReadUrl: (key) => this.mediaService.getSignedReadUrl(key),
    });
  }

  async addNote(
    reviewer: AuthenticatedUser,
    issueId: string,
    input: AddReviewerNoteInput,
  ): Promise<IssueDetailDto> {
    const issue = await this.prisma.environmentalIssue.findUnique({
      where: { id: issueId },
      select: { id: true },
    });
    if (!issue) {
      throw new NotFoundException("Complaint not found.");
    }

    await this.prisma.reviewerActivity.create({
      data: {
        issueId: issue.id,
        reviewerId: reviewer.id,
        actionType: input.actionType,
        summary: input.note,
      },
    });

    return this.getIssueDetail(issue.id);
  }
}

import { Injectable } from "@nestjs/common";
import {
  AttachmentKind,
  ISSUE_STATUS_META,
  type IssueDetailDto,
  type IssueStatus,
  type IssueSummaryDto,
  ReviewerActionType,
} from "@greenblock/shared";
import type { Prisma } from "@prisma/client";

export const ISSUE_SUMMARY_INCLUDE = {
  category: {
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      iconKey: true,
      sortOrder: true,
    },
  },
  location: {
    select: {
      latitude: true,
      longitude: true,
      formattedAddress: true,
      city: true,
      neighborhood: true,
      wasManuallyAdjusted: true,
    },
  },
  attachments: {
    where: { uploadStatus: "CONFIRMED" },
    select: { id: true, kind: true },
  },
  reviewerActivities: {
    where: {
      actionType: {
        in: [
          ReviewerActionType.PUBLIC_UPDATE,
          ReviewerActionType.STATUS_TRANSITION,
          ReviewerActionType.RESOLUTION_EVIDENCE_ADDED,
        ],
      },
    },
    orderBy: { createdAt: "desc" },
    take: 1,
    include: {
      reviewer: {
        select: { name: true },
      },
    },
  },
  reporter: {
    select: { id: true, name: true, neighborhood: true },
  },
} satisfies Prisma.EnvironmentalIssueInclude;

export const ISSUE_DETAIL_INCLUDE = {
  category: {
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      iconKey: true,
      sortOrder: true,
    },
  },
  location: true,
  attachments: {
    where: { uploadStatus: "CONFIRMED" },
    orderBy: { createdAt: "asc" },
  },
  statusHistory: {
    orderBy: { createdAt: "asc" },
    include: {
      actor: {
        select: { name: true, role: true },
      },
    },
  },
  reviewerActivities: {
    orderBy: { createdAt: "desc" },
    include: {
      reviewer: {
        select: { name: true },
      },
    },
  },
  reporter: {
    select: {
      id: true,
      name: true,
      email: true,
      neighborhood: true,
    },
  },
} satisfies Prisma.EnvironmentalIssueInclude;

export type IssueSummaryRecord = Prisma.EnvironmentalIssueGetPayload<{
  include: typeof ISSUE_SUMMARY_INCLUDE;
}>;

export type IssueDetailRecord = Prisma.EnvironmentalIssueGetPayload<{
  include: typeof ISSUE_DETAIL_INCLUDE;
}>;

@Injectable()
export class TrackingService {
  getStatusMetadata(status: IssueStatus) {
    return ISSUE_STATUS_META[status];
  }

  toSummaryDto(record: IssueSummaryRecord, includeReporter = false): IssueSummaryDto {
    const evidenceCount = record.attachments.filter(
      (a) => a.kind === AttachmentKind.EVIDENCE,
    ).length;
    const resolutionCount = record.attachments.filter(
      (a) => a.kind === AttachmentKind.RESOLUTION_PROOF,
    ).length;

    const latestActivity = record.reviewerActivities[0] ?? null;

    return {
      id: record.id,
      complaintCode: record.complaintCode,
      title: record.title,
      status: record.status,
      category: record.category,
      location: record.location,
      attachmentCount: evidenceCount,
      resolutionAttachmentCount: resolutionCount,
      latestUpdate: latestActivity
        ? {
            summary: latestActivity.summary,
            actorName: latestActivity.reviewer.name,
            createdAt: latestActivity.createdAt.toISOString(),
          }
        : null,
      ...(includeReporter ? { reporter: record.reporter } : {}),
      submittedAt: record.submittedAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  async toDetailDto(
    record: IssueDetailRecord,
    options: {
      includeInternal: boolean;
      signReadUrl: (objectKey: string) => Promise<string>;
    },
  ): Promise<IssueDetailDto> {
    const attachments = await Promise.all(
      record.attachments.map(async (att) => ({
        id: att.id,
        kind: att.kind,
        mimeType: att.mimeType,
        byteSize: att.byteSize,
        width: att.width,
        height: att.height,
        caption: att.caption,
        readUrl: await options.signReadUrl(att.objectKey),
        createdAt: att.createdAt.toISOString(),
      })),
    );

    const publicUpdates = record.reviewerActivities
      .filter(
        (act) =>
          act.actionType === ReviewerActionType.PUBLIC_UPDATE ||
          act.actionType === ReviewerActionType.RESOLUTION_EVIDENCE_ADDED,
      )
      .map((act) => ({
        id: act.id,
        actionType: act.actionType,
        summary: act.summary,
        reviewerName: act.reviewer.name,
        createdAt: act.createdAt.toISOString(),
      }));

    const internalActivities = options.includeInternal
      ? record.reviewerActivities.map((act) => ({
          id: act.id,
          actionType: act.actionType,
          summary: act.summary,
          reviewerName: act.reviewer.name,
          createdAt: act.createdAt.toISOString(),
        }))
      : undefined;

    return {
      id: record.id,
      complaintCode: record.complaintCode,
      title: record.title,
      description: record.description,
      status: record.status,
      category: record.category,
      location: record.location
        ? {
            latitude: record.location.latitude,
            longitude: record.location.longitude,
            accuracyMeters: record.location.accuracyMeters,
            locationSource: record.location.locationSource,
            formattedAddress: record.location.formattedAddress,
            street: record.location.street,
            neighborhood: record.location.neighborhood,
            city: record.location.city,
            postalCode: record.location.postalCode,
            countryCode: record.location.countryCode,
            geocodingProvider: record.location.geocodingProvider,
            wasManuallyAdjusted: record.location.wasManuallyAdjusted,
          }
        : null,
      attachments,
      statusHistory: record.statusHistory.map((item) => ({
        id: item.id,
        fromStatus: item.fromStatus,
        toStatus: item.toStatus,
        note: item.note,
        actorName: item.actor.name,
        actorRole: item.actor.role,
        createdAt: item.createdAt.toISOString(),
      })),
      publicUpdates,
      ...(internalActivities ? { internalActivities } : {}),
      reporter: {
        id: record.reporter.id,
        name: record.reporter.name,
        ...(options.includeInternal ? { email: record.reporter.email } : {}),
        neighborhood: record.reporter.neighborhood,
      },
      submittedAt: record.submittedAt.toISOString(),
      acknowledgedAt: record.acknowledgedAt ? record.acknowledgedAt.toISOString() : null,
      resolvedAt: record.resolvedAt ? record.resolvedAt.toISOString() : null,
      closedAt: record.closedAt ? record.closedAt.toISOString() : null,
      updatedAt: record.updatedAt.toISOString(),
    };
  }
}

import { UserRole } from "./roles";

export const IssueStatus = {
  REPORTED: "REPORTED",
  ACKNOWLEDGED: "ACKNOWLEDGED",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLUTION_SUBMITTED: "RESOLUTION_SUBMITTED",
  RESOLVED: "RESOLVED",
  CLOSED: "CLOSED",
} as const;

export type IssueStatus = (typeof IssueStatus)[keyof typeof IssueStatus];

export const ISSUE_STATUS_ORDER: readonly IssueStatus[] = [
  IssueStatus.REPORTED,
  IssueStatus.ACKNOWLEDGED,
  IssueStatus.IN_PROGRESS,
  IssueStatus.RESOLUTION_SUBMITTED,
  IssueStatus.RESOLVED,
  IssueStatus.CLOSED,
];

export interface IssueStatusMetadata {
  readonly status: IssueStatus;
  readonly label: string;
  readonly description: string;
  readonly step: number;
  readonly requiresResolutionEvidence: boolean;
}

export const ISSUE_STATUS_META: Record<IssueStatus, IssueStatusMetadata> = {
  [IssueStatus.REPORTED]: {
    status: IssueStatus.REPORTED,
    label: "Reported",
    description: "Submitted by a resident and awaiting initial reviewer triage.",
    step: 1,
    requiresResolutionEvidence: false,
  },
  [IssueStatus.ACKNOWLEDGED]: {
    status: IssueStatus.ACKNOWLEDGED,
    label: "Acknowledged",
    description: "Verified and logged by a reviewer for active follow-up.",
    step: 2,
    requiresResolutionEvidence: false,
  },
  [IssueStatus.IN_PROGRESS]: {
    status: IssueStatus.IN_PROGRESS,
    label: "In Progress",
    description: "Remediation or field verification work is actively underway.",
    step: 3,
    requiresResolutionEvidence: false,
  },
  [IssueStatus.RESOLUTION_SUBMITTED]: {
    status: IssueStatus.RESOLUTION_SUBMITTED,
    label: "Resolution Submitted",
    description: "Remediation evidence has been uploaded and is pending final confirmation.",
    step: 4,
    requiresResolutionEvidence: true,
  },
  [IssueStatus.RESOLVED]: {
    status: IssueStatus.RESOLVED,
    label: "Resolved",
    description: "Confirmed resolved by a reviewer with documented evidence.",
    step: 5,
    requiresResolutionEvidence: true,
  },
  [IssueStatus.CLOSED]: {
    status: IssueStatus.CLOSED,
    label: "Closed",
    description: "Finalized and archived after resolution verification.",
    step: 6,
    requiresResolutionEvidence: false,
  },
};

export const ALLOWED_STATUS_TRANSITIONS: Record<IssueStatus, readonly IssueStatus[]> = {
  [IssueStatus.REPORTED]: [IssueStatus.ACKNOWLEDGED],
  [IssueStatus.ACKNOWLEDGED]: [IssueStatus.IN_PROGRESS],
  [IssueStatus.IN_PROGRESS]: [IssueStatus.RESOLUTION_SUBMITTED],
  [IssueStatus.RESOLUTION_SUBMITTED]: [IssueStatus.RESOLVED, IssueStatus.IN_PROGRESS],
  [IssueStatus.RESOLVED]: [IssueStatus.CLOSED],
  [IssueStatus.CLOSED]: [],
};

export interface TransitionCheckResult {
  readonly allowed: boolean;
  readonly reason?: string;
}

/**
 * Validates whether a complaint lifecycle transition is permitted.
 * Residents can never independently transition status or mark complaints as resolved.
 */
export function canTransitionIssueStatus(
  from: IssueStatus,
  to: IssueStatus,
  actorRole: UserRole,
  hasResolutionEvidence = false,
): TransitionCheckResult {
  if (actorRole === UserRole.RESIDENT) {
    return {
      allowed: false,
      reason: "Residents cannot change complaint status or mark complaints as resolved.",
    };
  }

  if (from === to) {
    return {
      allowed: false,
      reason: `Complaint is already in status ${from}.`,
    };
  }

  const allowedTargets = ALLOWED_STATUS_TRANSITIONS[from];
  if (!allowedTargets.includes(to)) {
    return {
      allowed: false,
      reason: `Transition from ${from} to ${to} is not permitted.`,
    };
  }

  if (ISSUE_STATUS_META[to].requiresResolutionEvidence && !hasResolutionEvidence) {
    return {
      allowed: false,
      reason: `Transition to ${to} requires at least one confirmed resolution evidence attachment.`,
    };
  }

  return { allowed: true };
}

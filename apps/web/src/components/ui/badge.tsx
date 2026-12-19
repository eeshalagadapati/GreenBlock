import { ISSUE_STATUS_META, IssueStatus } from "@greenblock/shared";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[var(--gb-radius-pill)] border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
  {
    variants: {
      tone: {
        neutral:
          "border-[var(--gb-border)] bg-[var(--gb-surface-subtle)] text-[var(--gb-ink-secondary)]",
        success:
          "border-[var(--gb-success-border)] bg-[var(--gb-success-bg)] text-[var(--gb-success-ink)]",
        warning:
          "border-[var(--gb-warning-border)] bg-[var(--gb-warning-bg)] text-[var(--gb-warning-ink)]",
        danger:
          "border-[var(--gb-danger-border)] bg-[var(--gb-danger-bg)] text-[var(--gb-danger-ink)]",
        info: "border-[var(--gb-info-border)] bg-[var(--gb-info-bg)] text-[var(--gb-info-ink)]",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

const STATUS_STYLE_MAP: Record<IssueStatus, string> = {
  [IssueStatus.REPORTED]:
    "border-[var(--gb-status-reported-border)] bg-[var(--gb-status-reported-bg)] text-[var(--gb-status-reported-ink)]",
  [IssueStatus.ACKNOWLEDGED]:
    "border-[var(--gb-status-acknowledged-border)] bg-[var(--gb-status-acknowledged-bg)] text-[var(--gb-status-acknowledged-ink)]",
  [IssueStatus.IN_PROGRESS]:
    "border-[var(--gb-status-in-progress-border)] bg-[var(--gb-status-in-progress-bg)] text-[var(--gb-status-in-progress-ink)]",
  [IssueStatus.RESOLUTION_SUBMITTED]:
    "border-[var(--gb-status-resolution-submitted-border)] bg-[var(--gb-status-resolution-submitted-bg)] text-[var(--gb-status-resolution-submitted-ink)]",
  [IssueStatus.RESOLVED]:
    "border-[var(--gb-status-resolved-border)] bg-[var(--gb-status-resolved-bg)] text-[var(--gb-status-resolved-ink)]",
  [IssueStatus.CLOSED]:
    "border-[var(--gb-status-closed-border)] bg-[var(--gb-status-closed-bg)] text-[var(--gb-status-closed-ink)]",
};

export function IssueStatusBadge({
  status,
  className,
}: {
  status: IssueStatus;
  className?: string;
}) {
  const meta = ISSUE_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--gb-radius-pill)] border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLE_MAP[status],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

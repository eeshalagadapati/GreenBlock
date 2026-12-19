import {
  ISSUE_STATUS_META,
  ISSUE_STATUS_ORDER,
  type IssueStatus,
  type IssueStatusHistoryDto,
} from "@greenblock/shared";
import { Check, Clock } from "lucide-react";
import { IssueStatusBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function IssueLifecycleStepper({ currentStatus }: { currentStatus: IssueStatus }) {
  const currentStep = ISSUE_STATUS_META[currentStatus].step;

  return (
    <ol
      aria-label="Complaint lifecycle progress"
      className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
    >
      {ISSUE_STATUS_ORDER.map((status) => {
        const meta = ISSUE_STATUS_META[status];
        const isCompleted = meta.step < currentStep || currentStatus === "CLOSED";
        const isCurrent = status === currentStatus;

        return (
          <li
            key={status}
            className={cn(
              "flex items-center gap-2.5 rounded-[var(--gb-radius-md)] border px-3 py-2.5 text-xs transition-colors",
              isCurrent
                ? "border-[var(--gb-primary)] bg-[var(--gb-success-bg)] font-semibold text-[var(--gb-success-ink)]"
                : isCompleted
                  ? "border-[var(--gb-border)] bg-[var(--gb-surface-card)] text-[var(--gb-ink)]"
                  : "border-[var(--gb-border)] bg-[var(--gb-surface-subtle)] text-[var(--gb-ink-muted)]",
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                isCurrent
                  ? "bg-[var(--gb-primary)] text-white"
                  : isCompleted
                    ? "bg-[var(--gb-ink)] text-white"
                    : "bg-black/10 text-[var(--gb-ink-muted)]",
              )}
              aria-hidden="true"
            >
              {isCompleted && !isCurrent ? <Check className="h-3 w-3" /> : meta.step}
            </span>
            <span className="truncate">{meta.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function IssueStatusTimeline({ history }: { history: readonly IssueStatusHistoryDto[] }) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-[var(--gb-ink-muted)]">No status transitions recorded yet.</p>
    );
  }

  return (
    <ol className="space-y-4">
      {history.map((entry, idx) => (
        <li key={entry.id} className="relative flex gap-3.5 pl-1">
          {idx < history.length - 1 ? (
            <span
              aria-hidden="true"
              className="absolute left-[13px] top-7 h-[calc(100%-8px)] w-px bg-[var(--gb-border)]"
            />
          ) : null}
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface-card)] text-[var(--gb-ink-secondary)]"
          >
            <Clock className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 flex-1 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <IssueStatusBadge status={entry.toStatus} />
              <span className="text-xs text-[var(--gb-ink-muted)]">
                by <strong className="font-semibold text-[var(--gb-ink)]">{entry.actorName}</strong>
              </span>
              <time
                dateTime={entry.createdAt}
                className="font-mono text-[11px] text-[var(--gb-ink-muted)]"
              >
                {new Date(entry.createdAt).toLocaleString()}
              </time>
            </div>
            {entry.note ? (
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--gb-ink-secondary)]">
                {entry.note}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

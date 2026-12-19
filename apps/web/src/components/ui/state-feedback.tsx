import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Inbox } from "lucide-react";
import { Button } from "./button";
import { Skeleton } from "./skeleton";
import { cn } from "@/lib/utils";

export function LoadingPanel({
  label = "Loading data...",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "rounded-[var(--gb-radius-xl)] border border-[var(--gb-border)] bg-[var(--gb-surface-card)] p-6",
        className,
      )}
    >
      <div className="space-y-3">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-4 w-full max-w-md" />
        <div className="grid gap-3 pt-2 sm:grid-cols-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--gb-radius-xl)] border border-dashed border-[var(--gb-border-strong)] bg-[var(--gb-surface-card)] px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--gb-surface-subtle)] text-[var(--gb-ink-secondary)]">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="mt-4 text-base font-bold text-[var(--gb-ink)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--gb-ink-muted)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load this section",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-[var(--gb-radius-xl)] border border-[var(--gb-danger-border)] bg-[var(--gb-danger-bg)] p-5 text-[var(--gb-danger-ink)] sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-0.5 text-sm opacity-90">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry} className="shrink-0 bg-white">
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function SuccessBanner({
  title,
  description,
  referenceCode,
  className,
}: {
  title: string;
  description: string;
  referenceCode?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-[var(--gb-radius-xl)] border border-[var(--gb-success-border)] bg-[var(--gb-success-bg)] p-5 text-[var(--gb-success-ink)]",
        className,
      )}
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold">{title}</h3>
          {referenceCode ? (
            <span className="rounded-[var(--gb-radius-pill)] border border-[var(--gb-success-border)] bg-white px-2.5 py-0.5 font-mono text-xs font-semibold">
              {referenceCode}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm opacity-90">{description}</p>
      </div>
    </div>
  );
}

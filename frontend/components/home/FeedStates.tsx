"use client";

export function FeedSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading reports"
      className="flex flex-col gap-3.5"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4"
        >
          <div className="flex gap-3">
            <div className="flex w-9 shrink-0 flex-col items-center gap-2 pt-1">
              <div className="h-7 w-7 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-6 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-7 w-7 rounded-lg bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="aspect-video w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center justify-between pt-1">
                <div className="h-5 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  hasFilters: boolean;
  onResetFilters?: () => void;
}

export function EmptyState({ hasFilters, onResetFilters }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-white px-6 py-12 text-center shadow-sm dark:border-emerald-900/60 dark:bg-slate-900">
      <div
        aria-hidden="true"
        className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <path d="M12 22c4.97 0 9-4.03 9-9 0-4.97-9-11-9-11S3 8.03 3 13c0 4.97 4.03 9 9 9Z" />
          <path d="M12 13v5" />
          <path d="M12 13l3-3" />
        </svg>
      </div>
      <h2 className="text-[1rem] font-bold text-slate-900 dark:text-white">
        No reports here. Be the first!
      </h2>
      <p className="mt-1 text-[0.84rem] text-slate-500 dark:text-slate-400">
        {hasFilters
          ? "No neighbourhood issues match your current filters."
          : "Your block looks clean right now."}
      </p>
      {hasFilters && onResetFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 inline-flex items-center rounded-full bg-emerald-600 px-4 py-2 text-[0.82rem] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center dark:border-rose-900/60 dark:bg-rose-950/30"
    >
      <h2 className="text-[0.98rem] font-bold text-rose-900 dark:text-rose-200">
        Couldn&apos;t load the neighbourhood feed
      </h2>
      <p className="mt-1 text-[0.82rem] text-rose-700 dark:text-rose-300">
        {message || "Something went wrong while fetching reports."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center rounded-full bg-rose-600 px-4 py-2 text-[0.82rem] font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
      >
        Retry
      </button>
    </div>
  );
}

export function EndOfFeed() {
  return (
    <div className="flex items-center gap-3 py-6 text-[0.78rem] font-medium text-slate-400 dark:text-slate-500">
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      <span>You&apos;re all caught up in your block</span>
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

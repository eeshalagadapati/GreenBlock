import Link from "next/link";
import { Suspense } from "react";
import { REPORT_SEED_META } from "@frontend/lib/reports/seed";

/**
 * Placeholder detail page for a single issue report.
 * TODO: Fetch live report details, map preview, and comments thread from the backend API.
 */
async function ReportDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meta = REPORT_SEED_META[id];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
        Report #{id}
      </p>
      <h1 className="mt-2 text-[1.4rem] font-bold tracking-tight text-slate-900 dark:text-white">
        {meta ? meta.title : "Neighbourhood issue report"}
      </h1>
      {meta && (
        <p className="mt-2 text-[0.9rem] text-slate-500 dark:text-slate-400">
          Area: {meta.areaName}
        </p>
      )}
      <p className="mt-4 rounded-xl bg-slate-50 p-4 text-[0.86rem] text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
        Placeholder detail page. Full report timeline, status updates, and
        comments will live here.
      </p>
    </div>
  );
}

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-dvh bg-[var(--gb-surface)] px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-[640px] space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[0.82rem] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <span aria-hidden="true">←</span> Back to Home feed
        </Link>
        <Suspense
          fallback={
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          }
        >
          <ReportDetailContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

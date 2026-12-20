"use client";

import {
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@shared/types/report";

const STATUS_STYLES: Readonly<
  Record<ReportStatus, { bg: string; text: string; dot: string }>
> = {
  reported: {
    bg: "bg-slate-100 dark:bg-slate-800/80",
    text: "text-slate-700 dark:text-slate-200",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
  acknowledged: {
    bg: "bg-amber-50 dark:bg-amber-950/60",
    text: "text-amber-800 dark:text-amber-200",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  in_progress: {
    bg: "bg-sky-50 dark:bg-sky-950/60",
    text: "text-sky-800 dark:text-sky-200",
    dot: "bg-sky-500 dark:bg-sky-400",
  },
  resolved: {
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-800 dark:text-emerald-200",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
};

interface StatusChipProps {
  status: ReportStatus;
}

export function StatusChip({ status }: StatusChipProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold ${style.bg} ${style.text}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
      />
      {REPORT_STATUS_LABELS[status]}
    </span>
  );
}

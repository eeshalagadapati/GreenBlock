"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { memo, useCallback } from "react";
import {
  REPORT_CATEGORY_LABELS,
  type Report,
  type VoteValue,
} from "@shared/types/report";
import { formatRelativeTime } from "@frontend/utils/ranking";
import { StatusChip } from "./StatusChip";
import { VoteButtons } from "./VoteButtons";

export interface ReportCardProps {
  report: Report;
  index: number;
  nowMs: number;
  isMeTooActive: boolean;
  onVote: (reportId: string, nextValue: VoteValue) => void;
  onOpenPhoto: (photo: { url: string; alt: string; title: string }) => void;
  onToggleMeToo: (reportId: string) => void;
  onShare: (report: Report) => void;
}

/**
 * Reddit-style issue report card.
 * Wrapped in React.memo with stable callbacks so voting on one card does not re-render siblings.
 * TODO: Wire comments drawer, real author profile links, and full report detail view.
 */
export const ReportCard = memo(function ReportCard({
  report,
  index,
  nowMs,
  isMeTooActive,
  onVote,
  onOpenPhoto,
  onToggleMeToo,
  onShare,
}: ReportCardProps) {
  const handleOpenPhoto = useCallback(() => {
    onOpenPhoto({
      url: report.photoUrl,
      alt: `${report.title} at ${report.location.areaName}`,
      title: report.title,
    });
  }, [onOpenPhoto, report.location.areaName, report.photoUrl, report.title]);

  const handleMeToo = useCallback(() => {
    onToggleMeToo(report.id);
  }, [onToggleMeToo, report.id]);

  const handleShare = useCallback(() => {
    onShare(report);
  }, [onShare, report]);

  const relativeTime = formatRelativeTime(report.createdAt, nowMs);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{
        duration: 0.26,
        delay: Math.min(index * 0.045, 0.2),
        layout: { type: "spring", stiffness: 360, damping: 32 },
      }}
      className="group rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] transition-shadow hover:shadow-[0_10px_28px_-12px_rgba(15,23,42,0.14)] dark:border-slate-800 dark:bg-slate-900 sm:p-4"
    >
      <div className="flex items-start gap-2.5 sm:gap-3.5">
        {/* Left: Reddit-style vote column */}
        <VoteButtons
          reportId={report.id}
          title={report.title}
          upvotes={report.upvotes}
          downvotes={report.downvotes}
          userVote={report.userVote}
          onVote={onVote}
        />

        {/* Right: Report body */}
        <div className="min-w-0 flex-1">
          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] text-slate-500 dark:text-slate-400">
            <img
              src={report.author.avatarUrl}
              alt={`${report.author.name}'s avatar`}
              width={24}
              height={24}
              loading="lazy"
              className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-emerald-200 dark:ring-emerald-800"
            />
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {report.author.name}
            </span>
            <span
              className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[0.65rem] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
              title={`Contributor level ${report.author.level}`}
            >
              Lv {report.author.level}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={report.createdAt}>{relativeTime}</time>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {report.location.areaName} · {report.distanceKm.toFixed(1)} km
            </span>
          </div>

          {/* Clickable title & 2-line description linking to detail page */}
          <Link
            href={`/report/${report.id}`}
            className="mt-2 block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <h2 className="text-[1rem] font-bold leading-snug tracking-[-0.015em] text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400 sm:text-[1.06rem]">
              {report.title}
            </h2>
            <p className="mt-1 line-clamp-2 text-[0.86rem] leading-relaxed text-slate-600 dark:text-slate-300">
              {report.description}
            </p>
          </Link>

          {/* 16:9 lazy-loaded photo (tap to open lightbox) */}
          <button
            type="button"
            onClick={handleOpenPhoto}
            aria-label={`Open photo for ${report.title}`}
            className="mt-3 block w-full overflow-hidden rounded-xl bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:bg-slate-800 dark:focus-visible:ring-offset-slate-900"
          >
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={report.photoUrl}
                alt={`${report.title} photo in ${report.location.areaName}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
            </div>
          </button>

          {/* Category tag, status chip, and assignee */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50/80 px-2.5 py-0.5 text-[0.7rem] font-semibold text-teal-800 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-200">
              {REPORT_CATEGORY_LABELS[report.category]}
            </span>
            <StatusChip status={report.status} />
            {report.assignedTo && (
              <span className="text-[0.72rem] font-medium text-slate-500 dark:text-slate-400">
                Assigned to:{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {report.assignedTo}
                </span>
              </span>
            )}
          </div>

          {/* Action footer */}
          <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2.5 dark:border-slate-800 sm:gap-2">
            {/* TODO: Replace link with live comments thread once backend comments API exists */}
            <Link
              href={`/report/${report.id}#comments`}
              aria-label={`${report.commentCount} comments on ${report.title}`}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.78rem] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.9}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span className="tabular-nums">{report.commentCount}</span>
            </Link>

            <button
              type="button"
              aria-pressed={isMeTooActive}
              onClick={handleMeToo}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.78rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isMeTooActive
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                  : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill={isMeTooActive ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={1.9}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="M18 11V6a2 2 0 0 0-4 0v5" />
                <path d="M14 10V4a2 2 0 0 0-4 0v6" />
                <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
                <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
              </svg>
              <span>{isMeTooActive ? "Me too ✓" : "Me too"}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={`Share report: ${report.title}`}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.78rem] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.9}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" x2="12" y1="2" y2="15" />
              </svg>
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
});

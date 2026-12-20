"use client";

import { motion } from "framer-motion";
import { memo } from "react";
import { formatScore } from "@frontend/utils/ranking";
import type { VoteValue } from "@shared/types/report";

interface VoteButtonsProps {
  reportId: string;
  title: string;
  upvotes: number;
  downvotes: number;
  userVote: VoteValue;
  onVote: (reportId: string, nextValue: VoteValue) => void;
}

function UpArrowIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M12 4 4.5 13H9v7h6v-7h4.5L12 4Z" />
    </svg>
  );
}

function DownArrowIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M12 20 19.5 11H15V4H9v7H4.5L12 20Z" />
    </svg>
  );
}

export const VoteButtons = memo(function VoteButtons({
  reportId,
  title,
  upvotes,
  downvotes,
  userVote,
  onVote,
}: VoteButtonsProps) {
  const score = upvotes - downvotes;
  const isUpvoted = userVote === 1;
  const isDownvoted = userVote === -1;

  const handleUpvote = () => {
    onVote(reportId, isUpvoted ? 0 : 1);
  };

  const handleDownvote = () => {
    onVote(reportId, isDownvoted ? 0 : -1);
  };

  const scoreColorClass = isUpvoted
    ? "text-orange-600 dark:text-orange-400"
    : isDownvoted
      ? "text-blue-600 dark:text-blue-400"
      : "text-slate-700 dark:text-slate-200";

  return (
    <div
      className="flex shrink-0 flex-col items-center gap-1 pt-0.5"
      onClick={(event) => event.stopPropagation()}
    >
      <motion.button
        type="button"
        whileTap={{ scale: 0.82 }}
        animate={isUpvoted ? { scale: [1, 1.24, 1] } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        aria-pressed={isUpvoted}
        aria-label={`Upvote report: ${title}`}
        onClick={handleUpvote}
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${
          isUpvoted
            ? "bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400"
            : "text-slate-400 hover:bg-orange-50/70 hover:text-orange-600 dark:text-slate-500 dark:hover:bg-orange-950/40 dark:hover:text-orange-400"
        }`}
      >
        <UpArrowIcon filled={isUpvoted} />
      </motion.button>

      <motion.span
        key={score}
        initial={{ scale: 0.9, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 450, damping: 24 }}
        aria-live="polite"
        title={`${score} net votes (${upvotes} up, ${downvotes} down)`}
        className={`min-w-[2.25rem] select-none text-center text-[0.8rem] font-bold tabular-nums ${scoreColorClass}`}
      >
        {formatScore(score)}
      </motion.span>

      <motion.button
        type="button"
        whileTap={{ scale: 0.82 }}
        animate={isDownvoted ? { scale: [1, 1.24, 1] } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        aria-pressed={isDownvoted}
        aria-label={`Downvote report: ${title}`}
        onClick={handleDownvote}
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${
          isDownvoted
            ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
            : "text-slate-400 hover:bg-blue-50/70 hover:text-blue-600 dark:text-slate-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-400"
        }`}
      >
        <DownArrowIcon filled={isDownvoted} />
      </motion.button>
    </div>
  );
});

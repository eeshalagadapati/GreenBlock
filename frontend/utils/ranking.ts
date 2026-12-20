import type { FeedSort, Report, VoteValue } from "@shared/types/report";

/** Computes the net Reddit-style vote score for a report. */
export function getScore(report: Pick<Report, "upvotes" | "downvotes">): number {
  return report.upvotes - report.downvotes;
}

/**
 * Computes the time-decayed "hot" ranking score.
 * Formula: score / (hoursSincePosted + 2) ^ 1.5
 */
export function getHotScore(
  report: Pick<Report, "upvotes" | "downvotes" | "createdAt">,
  nowMs: number = Date.now(),
): number {
  const createdMs = Date.parse(report.createdAt);
  const hoursSincePosted = Number.isFinite(createdMs)
    ? Math.max(0, (nowMs - createdMs) / 3600000)
    : 0;
  return getScore(report) / Math.pow(hoursSincePosted + 2, 1.5);
}

/**
 * Returns a new array of reports sorted according to the selected feed tab.
 * - `hot`: descending `getHotScore`
 * - `new`: descending `createdAt`
 * - `top`: descending net score
 * - `nearby`: ascending `distanceKm`
 */
export function sortReports(
  reports: readonly Report[],
  sort: FeedSort,
  nowMs: number = Date.now(),
): Report[] {
  const copy = [...reports];

  copy.sort((a, b) => {
    switch (sort) {
      case "hot":
        return getHotScore(b, nowMs) - getHotScore(a, nowMs);
      case "new":
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      case "top":
        return getScore(b) - getScore(a);
      case "nearby":
        return a.distanceKm - b.distanceKm;
    }
  });

  return copy;
}

/**
 * Applies a vote transition to a report's counts and userVote without mutation.
 * - Clicking the same arrow removes the vote (sets to 0).
 * - Clicking the opposite arrow switches the vote cleanly.
 */
export function applyVoteCounts(
  upvotes: number,
  downvotes: number,
  previousVote: VoteValue,
  nextVote: VoteValue,
): { upvotes: number; downvotes: number; userVote: VoteValue } {
  if (previousVote === nextVote) {
    return { upvotes, downvotes, userVote: nextVote };
  }

  let nextUp = upvotes;
  let nextDown = downvotes;

  if (previousVote === 1) nextUp = Math.max(0, nextUp - 1);
  if (previousVote === -1) nextDown = Math.max(0, nextDown - 1);

  if (nextVote === 1) nextUp += 1;
  if (nextVote === -1) nextDown += 1;

  return { upvotes: nextUp, downvotes: nextDown, userVote: nextVote };
}

/** Formats vote scores compactly (e.g., 1200 -> "1.2k", -1450 -> "-1.5k"). */
export function formatScore(score: number): string {
  const abs = Math.abs(score);
  if (abs >= 1000) {
    const scaled = (abs / 1000).toFixed(1).replace(/\.0$/, "");
    return `${score < 0 ? "-" : ""}${scaled}k`;
  }
  return String(score);
}

/** Formats an ISO timestamp into a compact relative age string (e.g., "2h ago"). */
export function formatRelativeTime(
  isoDate: string,
  nowMs: number = Date.now(),
): string {
  const targetMs = Date.parse(isoDate);
  if (!Number.isFinite(targetMs)) return "";

  const diffSeconds = Math.max(0, Math.floor((nowMs - targetMs) / 1000));
  if (diffSeconds < 60) return "just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths}mo ago`;
}

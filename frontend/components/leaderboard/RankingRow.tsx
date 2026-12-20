"use client";

import type { LeaderboardScope, RankedEcoUser } from "@shared/types/leaderboard";
import { AnimatedXP } from "./AnimatedXP";
import {
  FlameIcon,
  TreePineIcon,
  TrendDownIcon,
  TrendUpIcon,
} from "./LeaderboardIcons";
import { UserAvatar } from "./UserAvatar";

interface RankingRowProps {
  user: RankedEcoUser;
  scope: LeaderboardScope;
  isHighlighted?: boolean;
  onSelectUser: (user: RankedEcoUser) => void;
}

export function RankingRow({
  user,
  scope,
  isHighlighted = false,
  onSelectUser,
}: RankingRowProps) {
  const isMe = Boolean(user.isCurrentUser);

  return (
    <button
      id={isMe ? "current-user-rank-row" : undefined}
      type="button"
      onClick={() => onSelectUser(user)}
      className={`group flex w-full items-center justify-between gap-2.5 rounded-2xl border px-3 py-3 text-left transition-all duration-200 sm:gap-4 sm:px-5 sm:py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
        isMe
          ? "border-[#10B981] bg-gradient-to-r from-emerald-50/95 via-white/95 to-lime-50/90 shadow-md shadow-emerald-900/10 ring-2 ring-[#10B981]/25"
          : "border-emerald-900/10 bg-white/85 shadow-sm shadow-emerald-950/[0.04] backdrop-blur-md hover:-translate-y-0.5 hover:border-[#10B981]/45 hover:bg-gradient-to-r hover:from-white hover:to-emerald-50/85 hover:shadow-md hover:shadow-emerald-900/10"
      } ${isHighlighted ? "ring-2 ring-[#A3E635] ring-offset-2" : ""}`}
    >
      {/* Left: Rank + Avatar + User Info */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-4">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold sm:h-9 sm:w-9 sm:text-sm ${
            isMe
              ? "bg-[#14532D] text-[#A3E635]"
              : "bg-emerald-950/[0.06] text-[#14532D]"
          }`}
        >
          #{user.rank}
        </div>

        <UserAvatar
          user={user}
          size="sm"
          ringClassName={
            isMe
              ? "ring-2 ring-[#10B981]"
              : "ring-2 ring-emerald-900/10 group-hover:ring-[#10B981]/50"
          }
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-bold text-[#14532D] sm:text-[0.95rem]">
              {user.username}
            </span>
            {isMe && (
              <span className="inline-flex items-center rounded-full bg-[#10B981] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white shadow-xs">
                YOU
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-emerald-100/90 px-2 py-0.5 text-[10px] font-bold text-[#064E3B]">
              Lvl {user.level}
            </span>
            {user.streakDays && user.streakDays >= 14 ? (
              <span className="hidden items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 sm:inline-flex">
                <FlameIcon className="h-3 w-3 text-amber-500" />
                {user.streakDays}d
              </span>
            ) : null}
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-600 sm:text-xs">
            {scope === "city" && (
              <span className="font-semibold text-emerald-800/90">
                {user.neighbourhood}
              </span>
            )}
            <span className="truncate">
              {user.segregationCount} segregation · {user.cleanupCount} clean-ups
            </span>
            <span className="hidden items-center gap-1 text-emerald-700 md:inline-flex">
              <TreePineIcon className="h-3 w-3" />
              {user.treePlantationCount} trees
            </span>
          </div>
        </div>
      </div>

      {/* Right: XP & Rank Movement */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="text-right">
          <p className="text-sm font-extrabold tracking-tight text-[#14532D] sm:text-base">
            <AnimatedXP value={user.activeXP} />
          </p>
          <p className="hidden text-[10px] font-medium text-slate-500 sm:block">
            {user.totalActivities} verified actions
          </p>
        </div>

        {/* Rank movement indicator */}
        <div
          aria-label={
            user.activeRankChange > 0
              ? `Moved up ${user.activeRankChange} positions`
              : user.activeRankChange < 0
                ? `Moved down ${Math.abs(user.activeRankChange)} positions`
                : "Rank unchanged"
          }
          className="flex w-11 shrink-0 items-center justify-end sm:w-14"
        >
          {user.activeRankChange > 0 ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-1 text-[11px] font-bold text-[#14532D]">
              <TrendUpIcon className="h-3 w-3 text-[#10B981]" />
              {user.activeRankChange}
            </span>
          ) : user.activeRankChange < 0 ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-1 text-[11px] font-bold text-rose-700">
              <TrendDownIcon className="h-3 w-3 text-rose-600" />
              {Math.abs(user.activeRankChange)}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
              —
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

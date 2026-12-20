"use client";

import type { RankedEcoUser } from "@shared/types/leaderboard";
import { AnimatedXP } from "./AnimatedXP";
import { TrendDownIcon, TrendUpIcon } from "./LeaderboardIcons";
import { UserAvatar } from "./UserAvatar";

interface PersonalRankCardProps {
  currentUser: RankedEcoUser | null;
  nextHigherUser: RankedEcoUser | null;
  xpToNextRank: number;
  progressToNextRank: number;
  onJumpToMe: () => void;
  onOpenMyProfile: (user: RankedEcoUser) => void;
}

export function PersonalRankCard({
  currentUser,
  nextHigherUser,
  xpToNextRank,
  progressToNextRank,
  onJumpToMe,
  onOpenMyProfile,
}: PersonalRankCardProps) {
  if (!currentUser) return null;

  const isLeader = !nextHigherUser;

  return (
    <div className="sticky bottom-3 z-30 mt-8">
      <div className="rounded-3xl border border-[#10B981]/50 bg-gradient-to-r from-[#064E3B]/95 via-[#14532D]/95 to-[#065F46]/95 p-3.5 text-white shadow-[0_20px_50px_-12px_rgba(6,78,59,0.65)] ring-1 ring-[#A3E635]/35 backdrop-blur-xl sm:px-5 sm:py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Left: Rank + Avatar + User details */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenMyProfile(currentUser)}
              className="group flex min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] rounded-2xl"
            >
              <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-[#A3E635]/40 bg-white/10 px-2.5 py-1.5 text-center">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#A3E635]">
                  Your Pos
                </span>
                <span className="text-base font-black leading-tight text-white sm:text-lg">
                  #{currentUser.rank}
                </span>
              </div>

              <UserAvatar
                user={currentUser}
                size="sm"
                ringClassName="ring-2 ring-[#A3E635] group-hover:scale-105 transition-transform"
              />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-sm font-bold text-white sm:text-base">
                    {currentUser.username}
                  </span>
                  <span className="rounded-full bg-[#A3E635] px-2 py-0.5 text-[10px] font-extrabold text-[#064E3B]">
                    Level {currentUser.level}
                  </span>
                  {currentUser.activeRankChange > 0 ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-bold text-[#A3E635]">
                      <TrendUpIcon className="h-2.5 w-2.5" />
                      {currentUser.activeRankChange}
                    </span>
                  ) : currentUser.activeRankChange < 0 ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-400/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                      <TrendDownIcon className="h-2.5 w-2.5" />
                      {Math.abs(currentUser.activeRankChange)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white/80">
                      —
                    </span>
                  )}
                </div>

                <p className="mt-0.5 truncate text-xs text-emerald-100/90">
                  {isLeader
                    ? "You are leading this Eco Arena! Keep up your streak."
                    : `Only ${xpToNextRank.toLocaleString("en-US")} XP more to reach Rank #${nextHigherUser.rank}!`}
                </p>
              </div>
            </button>
          </div>

          {/* Right: XP + Progress + Locate */}
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="min-w-[120px] flex-1 sm:w-44 sm:flex-initial">
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#A3E635]">
                  <AnimatedXP value={currentUser.activeXP} />
                </span>
                {!isLeader && (
                  <span className="text-emerald-100/80">
                    {progressToNextRank}%
                  </span>
                )}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#A3E635] transition-all duration-500 ease-out"
                  style={{ width: `${progressToNextRank}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onJumpToMe}
              className="shrink-0 rounded-full bg-[#A3E635] px-3.5 py-2 text-xs font-extrabold text-[#064E3B] shadow-sm transition-transform hover:scale-[1.03] hover:bg-[#bef264] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Locate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

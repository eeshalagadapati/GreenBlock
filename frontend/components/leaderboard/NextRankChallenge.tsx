"use client";

import { useState } from "react";
import { ECO_XP_ACTIONS } from "@frontend/lib/leaderboard/sample-data";
import type { RankedEcoUser } from "@shared/types/leaderboard";
import { SparkleIcon, TrophyFilledIcon } from "./LeaderboardIcons";
import { UserAvatar } from "./UserAvatar";

interface NextRankChallengeProps {
  currentUser: RankedEcoUser | null;
  nextHigherUser: RankedEcoUser | null;
  xpToNextRank: number;
  progressToNextRank: number;
  onSelectUser: (user: RankedEcoUser) => void;
}

export function NextRankChallenge({
  currentUser,
  nextHigherUser,
  xpToNextRank,
  progressToNextRank,
  onSelectUser,
}: NextRankChallengeProps) {
  const [showWays, setShowWays] = useState(false);

  if (!currentUser) return null;

  const isFirstPlace = !nextHigherUser;

  return (
    <section
      aria-label="Next rank challenge"
      className="relative z-10 mt-7 rounded-3xl border border-[#10B981]/25 bg-gradient-to-br from-white/95 via-emerald-50/90 to-lime-50/85 p-4 shadow-lg shadow-emerald-950/[0.06] backdrop-blur-md sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#14532D] to-[#10B981] text-[#A3E635] shadow-md">
            <TrophyFilledIcon className="h-5 w-5" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#14532D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                <SparkleIcon className="h-2.5 w-2.5" />
                Next Rank Challenge
              </span>
              {currentUser.pendingUnverifiedXP ? (
                <span className="text-[11px] font-medium text-emerald-800/80">
                  +{currentUser.pendingUnverifiedXP} XP pending verification
                </span>
              ) : null}
            </div>

            {isFirstPlace ? (
              <p className="mt-1.5 text-sm font-bold text-[#14532D] sm:text-base">
                You hold Rank #1! Keep logging verified actions to defend your Eco Champion crown.
              </p>
            ) : (
              <p className="mt-1.5 text-sm font-bold text-[#14532D] sm:text-base">
                Only{" "}
                <span className="text-[#10B981]">
                  {xpToNextRank.toLocaleString("en-US")} XP
                </span>{" "}
                more to overtake{" "}
                <span className="underline decoration-[#10B981]/50 underline-offset-4">
                  {nextHigherUser.username}
                </span>{" "}
                and claim Rank #{nextHigherUser.rank}!
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nextHigherUser && (
            <button
              type="button"
              onClick={() => onSelectUser(nextHigherUser)}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-3.5 py-2 text-xs font-bold text-[#14532D] shadow-xs transition-all hover:border-[#10B981] hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
            >
              <UserAvatar user={nextHigherUser} size="xs" ringClassName="ring-1 ring-emerald-500/40" />
              <span>Compare #{nextHigherUser.rank}</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={showWays}
            onClick={() => setShowWays((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            <span>{showWays ? "Hide XP Guide" : "How to Earn XP"}</span>
          </button>
        </div>
      </div>

      {/* Progress bar toward overtaking next rank */}
      {!isFirstPlace && (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-emerald-900/80">
            <span>
              Rank #{currentUser.rank} ({currentUser.activeXP.toLocaleString("en-US")} XP)
            </span>
            <span>
              Target: Rank #{nextHigherUser.rank} (
              {nextHigherUser.activeXP.toLocaleString("en-US")} XP)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-950/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#14532D] via-[#10B981] to-[#A3E635] transition-all duration-500 ease-out"
              style={{ width: `${progressToNextRank}%` }}
            />
          </div>
        </div>
      )}

      {/* Expandable verified GreenBlock actions guide */}
      {showWays && (
        <div className="mt-4 grid gap-2.5 border-t border-emerald-900/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {ECO_XP_ACTIONS.map((item) => (
            <div
              key={item.action}
              className="rounded-2xl border border-emerald-900/10 bg-white/90 p-3 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#14532D]">
                  {item.action}
                </span>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-[#14532D]">
                  {item.xp}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

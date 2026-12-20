"use client";

import { useState } from "react";
import type { LeaderboardScope, RankedEcoUser } from "@shared/types/leaderboard";
import { CloseIcon, SearchIcon } from "./LeaderboardIcons";
import { RankingRow } from "./RankingRow";

interface RankingListProps {
  users: RankedEcoUser[];
  scope: LeaderboardScope;
  highlightedUserId: string | null;
  onSelectUser: (user: RankedEcoUser) => void;
  onJumpToMe: () => void;
  hasCurrentUserInList: boolean;
}

export function RankingList({
  users,
  scope,
  highlightedUserId,
  onSelectUser,
  onJumpToMe,
  hasCurrentUserInList,
}: RankingListProps) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const filteredUsers = normalized
    ? users.filter(
        (u) =>
          u.username.toLowerCase().includes(normalized) ||
          u.neighbourhood.toLowerCase().includes(normalized),
      )
    : users;

  return (
    <section aria-label="Arena rankings" className="relative z-10 mt-6">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#14532D] sm:text-xl">
            Challenger Rankings
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Click any eco-warrior to inspect their verified impact &amp; compare stats
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or area..."
              aria-label="Search participants"
              className="w-full rounded-full border border-emerald-900/15 bg-white/90 py-1.5 pl-8 pr-8 text-xs font-medium text-[#14532D] placeholder:text-slate-400 shadow-xs backdrop-blur-md focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <CloseIcon className="h-3 w-3" />
              </button>
            )}
          </div>

          {hasCurrentUserInList && (
            <button
              type="button"
              onClick={onJumpToMe}
              className="shrink-0 rounded-full border border-[#10B981]/35 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-[#14532D] transition-colors hover:bg-[#10B981] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
            >
              Find My Rank
            </button>
          )}
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-emerald-900/10 bg-white/80 p-8 text-center shadow-sm backdrop-blur-md">
          <p className="text-sm font-semibold text-[#14532D]">
            {users.length === 0
              ? "All participants in this view are on the Top 3 Podium!"
              : `No participants matched "${query}".`}
          </p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-2.5 rounded-full bg-[#14532D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#064E3B]"
            >
              Reset filter
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredUsers.map((user) => (
            <RankingRow
              key={user.userId}
              user={user}
              scope={scope}
              isHighlighted={highlightedUserId === user.userId}
              onSelectUser={onSelectUser}
            />
          ))}
        </div>
      )}
    </section>
  );
}

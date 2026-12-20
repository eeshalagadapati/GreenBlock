"use client";

import { useState } from "react";
import type { BadgeItem } from "@shared/types/profile";

interface AchievementsProps {
  badges: readonly BadgeItem[];
}

const BADGE_EMOJI: Record<BadgeItem["iconName"], string> = {
  cleanup: "🧹",
  plastic: "🌊",
  segregation: "♻️",
  community: "🤝",
  streak: "🔥",
  planet: "🌎",
};

export function Achievements({ badges }: AchievementsProps) {
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section
      aria-labelledby="badges-heading"
      className="rounded-3xl border border-emerald-900/10 bg-white/85 p-6 shadow-[0_12px_35px_-12px_rgba(20,83,45,0.14)] backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="badges-heading"
            className="text-lg font-bold tracking-tight text-[#14291D]"
          >
            Badges & Achievements
          </h2>
          <p className="text-xs text-[#14291D]/65">
            Click any badge to view achievement details
          </p>
        </div>
        <span className="rounded-full bg-[#F0FDF4] px-3 py-1 text-xs font-bold text-[#14532D] ring-1 ring-emerald-500/20">
          {unlockedCount} / {badges.length} Unlocked
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((badge) => (
          <button
            key={badge.id}
            type="button"
            onClick={() =>
              setSelectedBadge(
                selectedBadge?.id === badge.id ? null : badge
              )
            }
            className={`eco-card-3d flex items-start gap-3.5 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
              badge.unlocked
                ? "border-emerald-500/25 bg-gradient-to-br from-white to-[#F0FDF4] shadow-sm"
                : "border-slate-200/80 bg-slate-50/70 opacity-60 grayscale-[40%]"
            }`}
          >
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl text-white shadow-md"
              style={{
                background: badge.unlocked
                  ? `linear-gradient(135deg, ${badge.colorFrom}, ${badge.colorTo})`
                  : "#94a3b8",
              }}
            >
              {BADGE_EMOJI[badge.iconName]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-sm font-bold text-[#14291D]">
                  {badge.title}
                </h3>
                {badge.unlocked ? (
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#14532D]">
                    Earned
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    Locked
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-[#14291D]/75">
                {badge.description}
              </p>
              {badge.unlocked && badge.dateEarned && (
                <p className="mt-1.5 text-[11px] font-medium text-[#10B981]">
                  Earned {badge.dateEarned}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {selectedBadge && (
        <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-[#F0FDF4] p-4 text-xs text-[#14291D]">
          <div>
            <p className="font-bold">
              {BADGE_EMOJI[selectedBadge.iconName]} {selectedBadge.title}
            </p>
            <p className="mt-0.5 text-[#14291D]/80">
              {selectedBadge.description}
              {selectedBadge.dateEarned
                ? ` (Earned on ${selectedBadge.dateEarned})`
                : " (Keep going to unlock this badge!)"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedBadge(null)}
            className="shrink-0 rounded-full bg-white px-3 py-1 font-semibold text-[#14532D] shadow-sm hover:bg-emerald-50"
          >
            Dismiss
          </button>
        </div>
      )}
    </section>
  );
}

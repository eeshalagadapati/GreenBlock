"use client";

import { LEVELS } from "@frontend/data/profile-data";

interface XPProgressProps {
  xp: number;
}

export function XPProgress({ xp }: XPProgressProps) {
  const currentLevel =
    LEVELS.find((l) => xp >= l.minXp && xp < l.maxXp) ??
    LEVELS[LEVELS.length - 1];
  const nextLevel = LEVELS.find((l) => l.level === currentLevel.level + 1);

  const range = currentLevel.maxXp - currentLevel.minXp;
  const progressInLevel = Math.max(0, xp - currentLevel.minXp);
  const percentage = Math.min(100, Math.round((progressInLevel / range) * 100));
  const xpToNext = nextLevel ? Math.max(0, currentLevel.maxXp - xp) : 0;

  return (
    <section
      aria-labelledby="xp-heading"
      className="rounded-3xl border border-emerald-900/10 bg-white/85 p-6 shadow-[0_12px_35px_-12px_rgba(20,83,45,0.14)] backdrop-blur-md"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#14532D] to-[#10B981] text-lg font-extrabold text-[#A3E635] shadow-md">
            L{currentLevel.level}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
              XP & Level System
            </p>
            <h2
              id="xp-heading"
              className="text-xl font-bold tracking-tight text-[#14291D]"
            >
              Level {currentLevel.level} – {currentLevel.title}
            </h2>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-2xl font-extrabold text-[#14532D]">
            {xp.toLocaleString()} <span className="text-sm font-semibold">XP</span>
          </p>
          <p className="text-xs font-medium text-[#14291D]/70">
            {nextLevel
              ? `${xpToNext.toLocaleString()} XP to ${nextLevel.title}`
              : "Max Level Reached!"}
          </p>
        </div>
      </div>

      {/* 3D-style Progress Bar */}
      <div className="mt-5">
        <div className="h-4 w-full overflow-hidden rounded-full bg-[#F0FDF4] p-0.5 shadow-inner ring-1 ring-emerald-900/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#14532D] via-[#10B981] to-[#A3E635] shadow-[0_2px_10px_rgba(16,185,129,0.45)] transition-all duration-700 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-[#14291D]/65">
          <span>{currentLevel.minXp.toLocaleString()} XP</span>
          <span className="text-[#14532D]">{percentage}% complete</span>
          <span>{currentLevel.maxXp.toLocaleString()} XP</span>
        </div>
      </div>

      {/* Level Ladder */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {LEVELS.map((lvl) => {
          const isReached = xp >= lvl.minXp;
          const isCurrent = lvl.level === currentLevel.level;
          return (
            <div
              key={lvl.level}
              className={`rounded-xl border px-3 py-2 text-center text-xs transition ${
                isCurrent
                  ? "border-[#10B981] bg-[#F0FDF4] font-bold text-[#14532D] shadow-sm"
                  : isReached
                    ? "border-emerald-900/10 bg-emerald-50/50 text-[#14291D]/80"
                    : "border-slate-200/70 bg-slate-50/60 text-slate-400"
              }`}
            >
              <p className="text-[10px] uppercase tracking-wider">
                Lvl {lvl.level}
              </p>
              <p className="truncate font-semibold">{lvl.title}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

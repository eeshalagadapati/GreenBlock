"use client";

import { FullscreenToggle } from "@frontend/components/fullscreen-toggle";
import type { HudSnapshot } from "@shared/types/litter-run";

interface LitterRunHUDProps {
  snapshot: HudSnapshot;
  isFullscreenSupported: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

function formatTime(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function LitterRunHUD({
  snapshot,
  isFullscreenSupported,
  isFullscreen,
  onToggleFullscreen,
}: LitterRunHUDProps) {
  const bagPct =
    snapshot.bagCapacity > 0
      ? Math.min(100, Math.round((snapshot.bagCount / snapshot.bagCapacity) * 100))
      : 0;
  const isLowTime = snapshot.timeRemaining <= 15;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2 px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Timer & Coins */}
        <div className="flex items-center gap-2">
          <div
            aria-label={`Time remaining: ${formatTime(snapshot.timeRemaining)}`}
            className={`rounded-2xl border-2 px-3 py-1.5 text-[0.95rem] font-extrabold tabular-nums shadow-md sm:px-3.5 ${
              isLowTime
                ? "border-rose-300 bg-rose-600 text-white"
                : "border-white/80 bg-[#111314]/90 text-[#d2ef63]"
            }`}
          >
            ⏱ {formatTime(snapshot.timeRemaining)}
          </div>

          <div
            aria-label={`Round coins: ${snapshot.coins}`}
            className="rounded-2xl border-2 border-amber-300 bg-amber-100/95 px-3 py-1.5 text-[0.95rem] font-extrabold tabular-nums text-amber-950 shadow-md sm:px-3.5"
          >
            🪙 {snapshot.coins}
          </div>
        </div>

        {/* Bag bar & Road Cleanliness */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-[136px] flex-col rounded-2xl border-2 border-white/80 bg-white/92 px-3 py-1.5 shadow-md">
            <div className="flex items-center justify-between text-[0.68rem] font-extrabold uppercase tracking-wide text-[#111314]">
              <span>Bag</span>
              <span className="tabular-nums">
                {snapshot.bagCount}/{snapshot.bagCapacity}
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{ width: `${bagPct}%` }}
                className={`h-full rounded-full transition-[width] duration-150 ${
                  snapshot.bagFull
                    ? "bg-rose-500"
                    : bagPct >= 70
                      ? "bg-amber-400"
                      : "bg-emerald-500"
                }`}
              />
            </div>
          </div>

          <div className="hidden min-w-[148px] flex-col rounded-2xl border-2 border-white/80 bg-white/92 px-3 py-1.5 shadow-md sm:flex">
            <div className="flex items-center justify-between text-[0.68rem] font-extrabold uppercase tracking-wide text-[#111314]">
              <span>Road Clean</span>
              <span className="tabular-nums">{snapshot.cleanlinessPct}%</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{ width: `${snapshot.cleanlinessPct}%` }}
                className="h-full rounded-full bg-sky-500 transition-[width] duration-200"
              />
            </div>
          </div>

          <div className="rounded-2xl border-2 border-white/80 bg-white/92 px-3 py-1.5 text-[0.78rem] font-extrabold tabular-nums text-[#111314] shadow-md">
            🧹 {snapshot.itemsCleaned}/{snapshot.totalLitter}
          </div>

          <FullscreenToggle
            isSupported={isFullscreenSupported}
            isFullscreen={isFullscreen}
            onToggle={onToggleFullscreen}
            tone="light"
          />
        </div>
      </div>

      {/* Rush Hour Event Banner */}
      {snapshot.rushHourActive && (
        <div
          role="status"
          aria-live="assertive"
          className="mx-auto animate-pulse rounded-full border-2 border-amber-200 bg-gradient-to-r from-orange-600 via-rose-600 to-orange-600 px-4 py-1.5 text-[0.84rem] font-black tracking-wide text-white shadow-lg sm:text-[0.9rem]"
        >
          🚨 RUSH HOUR! Heavy Traffic • 2x Coin Litter!
        </div>
      )}

      {/* Bag Full Alert Banner */}
      {snapshot.bagFull && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto rounded-full border-2 border-amber-200 bg-rose-600 px-4 py-1.5 text-[0.82rem] font-extrabold tracking-tight text-white shadow-lg sm:text-[0.88rem]"
        >
          Bag full! Go to drop-off
        </div>
      )}
    </div>
  );
}

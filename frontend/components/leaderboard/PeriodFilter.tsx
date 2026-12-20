"use client";

import type { CompetitionPeriod } from "@shared/types/leaderboard";
import { ShieldCheckIcon } from "./LeaderboardIcons";

interface PeriodOption {
  id: CompetitionPeriod;
  label: string;
}

const PERIOD_OPTIONS: readonly PeriodOption[] = [
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "allTime", label: "All Time" },
];

interface PeriodFilterProps {
  activePeriod: CompetitionPeriod;
  onChangePeriod: (period: CompetitionPeriod) => void;
  totalVerifiedActions: number;
}

export function PeriodFilter({
  activePeriod,
  onChangePeriod,
  totalVerifiedActions,
}: PeriodFilterProps) {
  return (
    <div className="relative z-20 mt-4 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-4">
      <div
        role="group"
        aria-label="Competition period"
        className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#064E3B]/55 p-1 shadow-lg shadow-emerald-950/20 backdrop-blur-md"
      >
        {PERIOD_OPTIONS.map((option) => {
          const isSelected = activePeriod === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChangePeriod(option.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-5 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${
                isSelected
                  ? "bg-[#A3E635] text-[#064E3B] shadow-sm"
                  : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-emerald-50/90 backdrop-blur-md">
        <ShieldCheckIcon className="h-3.5 w-3.5 text-[#A3E635]" />
        <span>
          {totalVerifiedActions.toLocaleString("en-US")} verified eco-actions
        </span>
      </div>
    </div>
  );
}

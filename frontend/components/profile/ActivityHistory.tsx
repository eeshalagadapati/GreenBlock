"use client";

import { useState } from "react";
import type { ActivityItem } from "@shared/types/profile";

interface ActivityHistoryProps {
  activities: readonly ActivityItem[];
}

const TYPE_FILTERS: readonly ("All" | ActivityItem["type"])[] = [
  "All",
  "Cleanup",
  "Report",
  "Segregation",
  "NGO Event",
];

const TYPE_BADGE_STYLES: Record<ActivityItem["type"], string> = {
  Cleanup: "bg-emerald-100 text-[#14532D]",
  Report: "bg-lime-100 text-[#3F6212]",
  Segregation: "bg-teal-100 text-teal-900",
  "NGO Event": "bg-green-100 text-[#14532D]",
};

export function ActivityHistory({ activities }: ActivityHistoryProps) {
  const [filter, setFilter] = useState<"All" | ActivityItem["type"]>("All");

  const filtered =
    filter === "All"
      ? activities
      : activities.filter((a) => a.type === filter);

  return (
    <section
      aria-labelledby="activity-heading"
      className="rounded-3xl border border-emerald-900/10 bg-white/85 p-6 shadow-[0_12px_35px_-12px_rgba(20,83,45,0.14)] backdrop-blur-md"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="activity-heading"
            className="text-lg font-bold tracking-tight text-[#14291D]"
          >
            Activity History
          </h2>
          <p className="text-xs text-[#14291D]/65">
            Timeline of your recent environmental actions
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TYPE_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filter === item
                  ? "bg-[#14532D] text-white shadow-sm"
                  : "bg-[#F0FDF4] text-[#14532D]/75 hover:bg-emerald-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <ol className="relative mt-5 space-y-4 border-l-2 border-emerald-500/25 pl-5">
        {filtered.map((activity) => (
          <li key={activity.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#10B981] shadow-sm"
            />
            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-emerald-900/10 bg-[#F0FDF4]/55 p-4 transition hover:bg-[#F0FDF4] sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      TYPE_BADGE_STYLES[activity.type]
                    }`}
                  >
                    {activity.type}
                  </span>
                  <span className="text-xs text-[#14291D]/60">
                    {activity.date} • {activity.location}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#14291D]">
                  {activity.title}
                </p>
              </div>

              <span className="inline-flex shrink-0 items-center self-start rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#10B981] shadow-sm ring-1 ring-emerald-500/20 sm:self-center">
                +{activity.xpEarned} XP
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

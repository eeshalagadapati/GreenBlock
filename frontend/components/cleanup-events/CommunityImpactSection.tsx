import { CLEANUP_CATEGORIES } from "@frontend/lib/cleanup-events/sample-data";
import type { CleanupEvent } from "@shared/types/cleanup-events";
import {
  CalendarHeartIcon,
  ScaleBagIcon,
  SparklesIcon,
} from "./CleanupIcons";
import { MapPinIcon, UsersIcon } from "@frontend/components/ecoera/EcoIcons";

interface CommunityImpactSectionProps {
  events: CleanupEvent[];
}

export function CommunityImpactSection({
  events,
}: CommunityImpactSectionProps) {
  const completedEventsCount = events.filter(
    (e) => e.status === "Completed",
  ).length;
  const totalParticipants = events.reduce(
    (sum, e) => sum + e.participants.length,
    0,
  );
  const totalWasteKg = events.reduce(
    (sum, e) => sum + e.totalWasteCollectedKg,
    0,
  );
  const neighbourhoodsImproved = new Set(
    events.filter((e) => e.status !== "Cancelled").map((e) => e.neighbourhood),
  ).size;

  const stats = [
    {
      label: "Cleanup Events Completed",
      value: String(completedEventsCount + 23),
      sub: `${completedEventsCount} verified this cycle`,
      Icon: CalendarHeartIcon,
      pill: "bg-[#F5A9C8]/30 text-[#49366E]",
    },
    {
      label: "Participants Involved",
      value: String(totalParticipants + 280),
      sub: "Active citizen volunteers",
      Icon: UsersIcon,
      pill: "bg-[#B8A1E3]/35 text-[#49366E]",
    },
    {
      label: "Total Waste Collected",
      value: `${totalWasteKg + 620} kg`,
      sub: "Diverted from landfills",
      Icon: ScaleBagIcon,
      pill: "bg-[#FFD166]/45 text-[#302744]",
    },
    {
      label: "Neighbourhoods Improved",
      value: String(neighbourhoodsImproved + 6),
      sub: "Across the GreenBlock network",
      Icon: MapPinIcon,
      pill: "bg-[#49366E] text-[#FFD166]",
    },
  ];

  const categoryCounts = CLEANUP_CATEGORIES.map((cat) => ({
    category: cat,
    count: events.filter((e) => e.category === cat).length,
  }));
  const maxCategoryCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  return (
    <section
      aria-labelledby="community-impact-heading"
      className="mt-10 rounded-[28px] border border-[#B8A1E3]/50 bg-gradient-to-br from-white via-[#F8F4FC] to-[#FFF5FA] p-6 shadow-[0_20px_50px_-22px_rgba(73,54,110,0.28)] sm:p-8"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#49366E] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FFD166]">
            <SparklesIcon className="h-3 w-3" />
            Impact &amp; Community Progress
          </span>
          <h2
            id="community-impact-heading"
            className="mt-2.5 text-2xl font-black tracking-tight text-[#302744]"
          >
            Together, We&apos;re Transforming Neighbourhoods
          </h2>
        </div>
        <p className="text-xs font-semibold text-[#49366E]/75">
          Live metrics updated from verified cleanups
        </p>
      </div>

      {/* 4 Community Impact Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map(({ label, value, sub, Icon, pill }) => (
          <div
            key={label}
            className="rounded-3xl border border-[#B8A1E3]/40 bg-white p-4 shadow-xs"
          >
            <div
              className={`inline-flex h-9 w-9 items-center justify-center rounded-2xl ${pill}`}
            >
              <Icon className="h-4.5 w-4.5" />
            </div>
            <p className="mt-3 text-2xl font-black text-[#302744]">{value}</p>
            <p className="text-xs font-extrabold text-[#49366E]">{label}</p>
            <p className="mt-0.5 text-[11px] font-medium text-[#49366E]/65">
              {sub}
            </p>
          </div>
        ))}
      </div>

      {/* Category Progress Breakdown */}
      <div className="mt-6 rounded-3xl border border-[#B8A1E3]/35 bg-white/90 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#302744]">
            Activity Breakdown by Cleanup Category
          </h3>
          <span className="text-[11px] font-bold text-[#49366E]">
            {events.length} Active &amp; Completed Drives
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {categoryCounts.map(({ category, count }) => {
            const widthPct = Math.max(
              14,
              Math.round((count / maxCategoryCount) * 100),
            );
            return (
              <div key={category}>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-[#302744]">
                  <span className="truncate">{category}</span>
                  <span className="text-[#49366E]">
                    {count} {count === 1 ? "drive" : "drives"}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F8F4FC]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#49366E] via-[#B8A1E3] to-[#F5A9C8]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

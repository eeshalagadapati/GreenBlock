"use client";

import {
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  SearchIcon,
  UsersIcon,
} from "@frontend/components/ecoera/EcoIcons";
import {
  CLEANUP_CATEGORIES,
  formatEventDate,
  formatEventTime,
} from "@frontend/lib/cleanup-events/sample-data";
import type {
  CleanupCategory,
  CleanupEvent,
  CleanupEventStatus,
  DateFilterOption,
} from "@shared/types/cleanup-events";
import { CategoryPoster, StarBoltIcon } from "./CleanupIcons";

interface DiscoverEventsSectionProps {
  events: CleanupEvent[];
  currentUserId: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  categoryFilter: "all" | CleanupCategory;
  onCategoryChange: (val: "all" | CleanupCategory) => void;
  dateFilter: DateFilterOption;
  onDateFilterChange: (val: DateFilterOption) => void;
  locationFilter: string;
  onLocationChange: (val: string) => void;
  locations: string[];
  onResetFilters: () => void;
  onViewDetails: (event: CleanupEvent) => void;
  onJoinEvent: (eventId: string) => void;
}

const STATUS_BADGE: Record<CleanupEventStatus, string> = {
  Published: "bg-[#B8A1E3]/30 text-[#49366E] border-[#B8A1E3]/60",
  "Live Today": "bg-[#FFD166]/45 text-[#49366E] border-[#FFD166]",
  "Pending Approval": "bg-[#F5A9C8]/35 text-[#49366E] border-[#F5A9C8]",
  Completed: "bg-[#49366E] text-white border-[#49366E]",
  Cancelled: "bg-rose-100 text-rose-800 border-rose-200",
};

export function DiscoverEventsSection({
  events,
  currentUserId,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  dateFilter,
  onDateFilterChange,
  locationFilter,
  onLocationChange,
  locations,
  onResetFilters,
  onViewDetails,
  onJoinEvent,
}: DiscoverEventsSectionProps) {
  return (
    <section aria-labelledby="discover-events-heading" className="mt-9">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#49366E]/70">
            Explore &amp; Participate
          </span>
          <h2
            id="discover-events-heading"
            className="mt-0.5 text-2xl font-black tracking-tight text-[#302744]"
          >
            Discover Events
          </h2>
        </div>
        <p className="text-xs font-semibold text-[#49366E]/75">
          Showing {events.length} cleanup{" "}
          {events.length === 1 ? "event" : "events"}
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="mt-4 rounded-3xl border border-[#B8A1E3]/45 bg-white p-4 shadow-[0_14px_34px_-16px_rgba(73,54,110,0.18)]">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#49366E]/55" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search event name, organizer, or area..."
              aria-label="Search cleanup events"
              className="w-full rounded-2xl border border-[#B8A1E3]/50 bg-[#F8F4FC] py-2.5 pl-10 pr-4 text-xs font-semibold text-[#302744] placeholder:text-[#49366E]/50 focus:border-[#49366E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8A1E3]/50"
            />
          </div>

          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value as DateFilterOption)}
            className="rounded-2xl border border-[#B8A1E3]/50 bg-[#F8F4FC] px-3.5 py-2.5 text-xs font-semibold text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
          >
            <option value="all">All Dates</option>
            <option value="this-week">This Week</option>
            <option value="this-month">This Month</option>
            <option value="completed">Completed Drives</option>
          </select>

          <select
            aria-label="Filter by location"
            value={locationFilter}
            onChange={(e) => onLocationChange(e.target.value)}
            className="rounded-2xl border border-[#B8A1E3]/50 bg-[#F8F4FC] px-3.5 py-2.5 text-xs font-semibold text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
          >
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div
          role="group"
          aria-label="Filter by cleanup category"
          className="mt-3 flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={categoryFilter === "all"}
            onClick={() => onCategoryChange("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
              categoryFilter === "all"
                ? "bg-gradient-to-r from-[#49366E] to-[#7B52AB] text-white shadow-sm"
                : "bg-[#F8F4FC] text-[#49366E] hover:bg-[#B8A1E3]/25"
            }`}
          >
            All Categories
          </button>
          {CLEANUP_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => onCategoryChange(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#49366E] to-[#F5A9C8] text-white shadow-sm"
                    : "bg-[#F8F4FC] text-[#49366E] hover:bg-[#F5A9C8]/25"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Event Cards Grid */}
      {events.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-[#B8A1E3]/40 bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-bold text-[#302744]">
            No cleanup events match your selected filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3 rounded-full bg-gradient-to-r from-[#49366E] to-[#F5A9C8] px-5 py-2 text-xs font-bold text-white shadow-sm"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => {
            const isJoined = evt.participants.some(
              (p) => p.userId === currentUserId,
            );
            const isFull = evt.participants.length >= evt.maxParticipants;
            const isClosed =
              evt.status === "Completed" ||
              evt.status === "Cancelled" ||
              evt.status === "Pending Approval";
            const fillPercent = Math.min(
              100,
              Math.round(
                (evt.participants.length / Math.max(1, evt.maxParticipants)) *
                  100,
              ),
            );

            return (
              <article
                key={evt.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#B8A1E3]/40 bg-white shadow-[0_16px_36px_-18px_rgba(73,54,110,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F5A9C8] hover:shadow-[0_24px_46px_-18px_rgba(73,54,110,0.34)]"
              >
                <div>
                  {/* Poster / Visual */}
                  <div className="relative">
                    <CategoryPoster
                      category={evt.category}
                      posterImageUrl={evt.posterImageUrl}
                      alt={`${evt.name} poster`}
                      className="h-40 w-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />

                    {/* Top badges: Status & XP */}
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold shadow-xs backdrop-blur-md ${STATUS_BADGE[evt.status]}`}
                      >
                        {evt.status}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD166] px-2.5 py-1 text-[11px] font-black text-[#302744] shadow-sm">
                        <StarBoltIcon className="h-3 w-3 text-[#49366E]" />+
                        {evt.xpReward} XP
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 pb-3">
                    <span className="inline-block rounded-full bg-[#F8F4FC] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#49366E]">
                      {evt.category}
                    </span>

                    <h3 className="mt-2 line-clamp-2 text-base font-extrabold leading-snug text-[#302744]">
                      {evt.name}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#302744]/75">
                      {evt.description}
                    </p>

                    <div className="mt-3.5 space-y-1.5 text-xs font-medium text-[#302744]/85">
                      <div className="flex items-center gap-2">
                        <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#49366E]" />
                        <span className="truncate">{evt.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ClockIcon className="h-3.5 w-3.5 shrink-0 text-[#49366E]" />
                        <span>
                          {formatEventDate(evt.date)} ·{" "}
                          {formatEventTime(evt.startTime)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="truncate text-[11px] font-semibold text-[#49366E]">
                          By {evt.organizerName}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#302744]">
                          <UsersIcon className="h-3.5 w-3.5 text-[#F5A9C8]" />
                          {evt.participants.length}/{evt.maxParticipants}
                        </span>
                      </div>
                    </div>

                    {/* Capacity bar */}
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F8F4FC]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#49366E] via-[#B8A1E3] to-[#F5A9C8]"
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-2.5 border-t border-[#F8F4FC] px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => onViewDetails(evt)}
                    className="rounded-full border border-[#B8A1E3]/70 bg-white px-4 py-2 text-xs font-bold text-[#49366E] transition-colors hover:bg-[#F8F4FC]"
                  >
                    View Details
                  </button>

                  {isJoined ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F8F4FC] px-4 py-2 text-xs font-extrabold text-[#49366E] ring-1 ring-[#B8A1E3]">
                      <CheckIcon className="h-3.5 w-3.5 text-[#49366E]" />
                      Joined
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isFull || isClosed}
                      onClick={() => onJoinEvent(evt.id)}
                      className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
                        isFull || isClosed
                          ? "cursor-not-allowed bg-slate-100 text-slate-400"
                          : "bg-gradient-to-r from-[#49366E] to-[#F5A9C8] text-white shadow-sm hover:brightness-105"
                      }`}
                    >
                      {evt.status === "Completed"
                        ? "Completed"
                        : evt.status === "Cancelled"
                          ? "Cancelled"
                          : evt.status === "Pending Approval"
                            ? "Pending Review"
                            : isFull
                              ? "Event Full"
                              : "Join Event"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

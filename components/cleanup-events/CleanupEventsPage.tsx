"use client";

import { useState } from "react";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/ecoera/EcoIcons";
import { EcoPageShell } from "@/components/ecoera/EcoPageShell";
import { INITIAL_CLEANUP_EVENTS } from "@/lib/ecoera/sample-data";
import type {
  CleanupEventItem,
  CleanupEventStatus,
} from "@/lib/ecoera/types";

type StatusFilter = "all" | CleanupEventStatus;

const STATUS_BADGE: Record<
  CleanupEventStatus,
  { label: string; className: string }
> = {
  scheduled: {
    label: "Upcoming",
    className: "bg-emerald-100 text-[#14532D] border-emerald-200",
  },
  ongoing: {
    label: "Live Now",
    className: "bg-[#A3E635]/35 text-[#064E3B] border-[#A3E635]",
  },
  completed: {
    label: "Completed",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export function CleanupEventsPage() {
  const [events, setEvents] = useState<CleanupEventItem[]>(INITIAL_CLEANUP_EVENTS);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<CleanupEventItem | null>(
    null,
  );
  const [showHostModal, setShowHostModal] = useState(false);

  // Host form state
  const [draftTitle, setDraftTitle] = useState("");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftNeighbourhood, setDraftNeighbourhood] = useState("Maple Ave");
  const [draftDate, setDraftDate] = useState("Sat, Jan 3");
  const [draftTime, setDraftTime] = useState("08:00 AM – 10:30 AM");
  const [draftDescription, setDraftDescription] = useState("");

  const toggleRegistration = (eventId: string) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId || evt.status === "completed") return evt;
        const nextRegistered = !evt.isRegistered;
        const updated: CleanupEventItem = {
          ...evt,
          isRegistered: nextRegistered,
          registeredCount: Math.max(
            0,
            evt.registeredCount + (nextRegistered ? 1 : -1),
          ),
        };
        if (selectedEvent?.id === eventId) {
          setSelectedEvent(updated);
        }
        return updated;
      }),
    );
  };

  const handleHostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftLocation.trim()) return;

    const newEvent: CleanupEventItem = {
      id: `evt-custom-${Date.now()}`,
      title: draftTitle.trim(),
      description:
        draftDescription.trim() ||
        "Neighbourhood volunteer clean-up and dry waste sorting drive.",
      location: draftLocation.trim(),
      neighbourhood: draftNeighbourhood.trim() || "Maple Ave",
      dateLabel: draftDate.trim() || "Sat, Jan 3",
      timeRange: draftTime.trim() || "08:00 AM – 10:30 AM",
      organizerName: "Maya Patel · Community Host",
      status: "scheduled",
      xpReward: 140,
      pointsReward: 350,
      registeredCount: 1,
      capacity: 30,
      isRegistered: true,
      checklist: ["Reusable gloves", "Refillable bottle", "Closed-toe shoes"],
      impactFocus: "Community Clean-up",
    };

    setEvents((prev) => [newEvent, ...prev]);
    setDraftTitle("");
    setDraftLocation("");
    setDraftDescription("");
    setShowHostModal(false);
    setStatusFilter("all");
  };

  const normalized = query.trim().toLowerCase();
  const filteredEvents = events.filter((evt) => {
    if (statusFilter !== "all" && evt.status !== statusFilter) return false;
    if (!normalized) return true;
    return (
      evt.title.toLowerCase().includes(normalized) ||
      evt.neighbourhood.toLowerCase().includes(normalized) ||
      evt.location.toLowerCase().includes(normalized)
    );
  });

  const registeredTotal = events.filter((e) => e.isRegistered).length;

  return (
    <EcoPageShell
      activeRoute="/cleanup-events"
      badgeText="Community Action Drives"
      title="Cleanup Events"
      subtitle="Join verified neighbourhood sweeps, lake drives, and sorting camps to earn XP & reward points."
      headerIcon={<CalendarIcon className="h-6 w-6 sm:h-7 sm:w-7" />}
      headerAside={
        <div className="flex items-center gap-2.5">
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-white backdrop-blur-md">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
              Your RSVPs
            </span>
            <span className="text-lg font-extrabold">{registeredTotal} Events</span>
          </div>
          <button
            type="button"
            onClick={() => setShowHostModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#A3E635] px-4 py-2.5 text-xs font-extrabold text-[#064E3B] shadow-md transition-transform hover:scale-[1.02] hover:bg-[#bef264] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Host Clean-up</span>
          </button>
        </div>
      }
    >
      {/* Filters & search bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white/90 p-3.5 shadow-sm backdrop-blur-md sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter events by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { id: "all", label: "All Drives" },
              { id: "scheduled", label: "Upcoming" },
              { id: "ongoing", label: "Live Now" },
              { id: "completed", label: "Completed" },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#14532D] text-white"
                    : "bg-emerald-50 text-[#14532D] hover:bg-emerald-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search neighbourhood or drive..."
            aria-label="Search cleanup events"
            className="w-full rounded-full border border-emerald-900/15 bg-white py-1.5 pl-8 pr-4 text-xs font-medium text-[#14532D] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
          />
        </div>
      </div>

      {/* Events grid */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-emerald-900/10 bg-white/85 p-10 text-center shadow-sm">
            <p className="text-sm font-bold text-[#14532D]">
              No cleanup events match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setQuery("");
              }}
              className="mt-3 rounded-full bg-[#14532D] px-4 py-2 text-xs font-bold text-white"
            >
              Show all events
            </button>
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const statusMeta = STATUS_BADGE[evt.status];
            const spotsLeft = Math.max(0, evt.capacity - evt.registeredCount);
            const fillPct = Math.min(
              100,
              Math.round((evt.registeredCount / Math.max(1, evt.capacity)) * 100),
            );

            return (
              <article
                key={evt.id}
                className="flex flex-col justify-between rounded-3xl border border-emerald-900/10 bg-white/90 p-5 shadow-md shadow-emerald-950/[0.04] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#10B981]/45 hover:shadow-lg"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532D]">
                        <SparkleIcon className="h-3 w-3 text-[#10B981]" />
                        +{evt.xpReward} XP
                      </span>
                      <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[11px] font-extrabold text-[#064E3B]">
                        +{evt.pointsReward} pts
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-3 text-lg font-extrabold tracking-tight text-[#14532D]">
                    {evt.title}
                  </h2>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {evt.description}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ClockIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <span>
                        {evt.dateLabel} · {evt.timeRange}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UsersIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <span>
                        {evt.registeredCount}/{evt.capacity} volunteers ·{" "}
                        {evt.status === "completed"
                          ? "Finished"
                          : `${spotsLeft} spots left`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981]"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2.5 border-t border-emerald-900/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(evt)}
                    className="rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-xs font-bold text-[#14532D] transition-colors hover:bg-emerald-50"
                  >
                    Event Details
                  </button>

                  {evt.status === "completed" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700">
                      <CheckIcon className="h-3.5 w-3.5" />
                      Attended
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleRegistration(evt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                        evt.isRegistered
                          ? "border border-[#10B981] bg-emerald-50 text-[#14532D] hover:bg-emerald-100"
                          : "bg-gradient-to-r from-[#14532D] to-[#10B981] text-white shadow-sm hover:brightness-105"
                      }`}
                    >
                      {evt.isRegistered ? (
                        <>
                          <CheckIcon className="h-3.5 w-3.5 text-[#10B981]" />
                          <span>Registered</span>
                        </>
                      ) : (
                        <span>Register Now</span>
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close event details"
            onClick={() => setSelectedEvent(null)}
            className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                  {selectedEvent.impactFocus}
                </span>
                <h3
                  id="event-detail-title"
                  className="mt-2 text-xl font-extrabold text-[#14532D]"
                >
                  {selectedEvent.title}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                  Organized by {selectedEvent.organizerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close"
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {selectedEvent.description}
            </p>

            <div className="mt-4 rounded-2xl bg-[#F0FDF4] p-4 text-xs text-[#14532D]">
              <p className="font-bold">Volunteer Checklist</p>
              <ul className="mt-2 space-y-1.5">
                {selectedEvent.checklist.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              {selectedEvent.status !== "completed" && (
                <button
                  type="button"
                  onClick={() => toggleRegistration(selectedEvent.id)}
                  className="rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-5 py-2 text-xs font-bold text-white shadow-sm"
                >
                  {selectedEvent.isRegistered
                    ? "Cancel Registration"
                    : "Confirm RSVP"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Host Clean-up Modal */}
      {showHostModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="host-event-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close host clean-up form"
            onClick={() => setShowHostModal(false)}
            className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
          />
          <form
            onSubmit={handleHostSubmit}
            className="relative z-10 w-full max-w-md rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3
                id="host-event-title"
                className="text-lg font-extrabold text-[#14532D]"
              >
                Propose a Neighbourhood Clean-up
              </h3>
              <button
                type="button"
                onClick={() => setShowHostModal(false)}
                aria-label="Close"
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Event Title
                </label>
                <input
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g., Maple Lane Saturday Sweep"
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#14532D]">
                    Neighbourhood
                  </label>
                  <input
                    value={draftNeighbourhood}
                    onChange={(e) => setDraftNeighbourhood(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14532D]">
                    Date
                  </label>
                  <input
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Meeting Location
                </label>
                <input
                  required
                  value={draftLocation}
                  onChange={(e) => setDraftLocation(e.target.value)}
                  placeholder="e.g., Maple Park South Entrance"
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Time Window
                </label>
                <input
                  value={draftTime}
                  onChange={(e) => setDraftTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={draftDescription}
                  onChange={(e) => setDraftDescription(e.target.value)}
                  placeholder="Briefly describe focus area & supplies..."
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowHostModal(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                Publish Event
              </button>
            </div>
          </form>
        </div>
      )}
    </EcoPageShell>
  );
}

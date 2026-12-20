"use client";

import { useState } from "react";
import {
  CalendarIcon,
  CheckIcon,
  MapPinIcon,
  UsersIcon,
} from "@frontend/components/ecoera/EcoIcons";
import { formatEventDate, formatEventTime } from "@frontend/lib/cleanup-events/sample-data";
import type { CleanupEvent } from "@shared/types/cleanup-events";
import {
  EditIcon,
  ShareIcon,
  TrashCancelIcon,
} from "./CleanupIcons";

type MyEventsTab = "joined" | "created";

interface MyEventsSectionProps {
  joinedEvents: CleanupEvent[];
  createdEvents: CleanupEvent[];
  currentUserId: string;
  onViewEvent: (event: CleanupEvent) => void;
  onLeaveEvent: (eventId: string) => void;
  onEditEvent: (event: CleanupEvent) => void;
  onCancelEvent: (eventId: string) => void;
  onViewParticipants: (event: CleanupEvent) => void;
  onShareEvent: (event: CleanupEvent) => void;
  onCompleteEventDirect: (event: CleanupEvent) => void;
  onPublishEvent: (eventId: string) => void;
}

export function MyEventsSection({
  joinedEvents,
  createdEvents,
  currentUserId,
  onViewEvent,
  onLeaveEvent,
  onEditEvent,
  onCancelEvent,
  onViewParticipants,
  onShareEvent,
  onCompleteEventDirect,
  onPublishEvent,
}: MyEventsSectionProps) {
  const [activeTab, setActiveTab] = useState<MyEventsTab>("joined");

  return (
    <section aria-labelledby="my-events-heading" className="mt-10">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#49366E]/70">
            Personal Schedule &amp; Management
          </span>
          <h2
            id="my-events-heading"
            className="mt-0.5 text-2xl font-black tracking-tight text-[#302744]"
          >
            My Events
          </h2>
        </div>

        {/* Two Tabs: Events I've Joined & Events I've Created */}
        <div
          role="tablist"
          aria-label="My events categories"
          className="inline-flex rounded-full border border-[#B8A1E3]/60 bg-white p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "joined"}
            onClick={() => setActiveTab("joined")}
            className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
              activeTab === "joined"
                ? "bg-gradient-to-r from-[#49366E] to-[#7B52AB] text-white shadow-xs"
                : "text-[#49366E] hover:bg-[#F8F4FC]"
            }`}
          >
            Events I&apos;ve Joined ({joinedEvents.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "created"}
            onClick={() => setActiveTab("created")}
            className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
              activeTab === "created"
                ? "bg-gradient-to-r from-[#49366E] to-[#F5A9C8] text-white shadow-xs"
                : "text-[#49366E] hover:bg-[#F8F4FC]"
            }`}
          >
            Events I&apos;ve Created ({createdEvents.length})
          </button>
        </div>
      </div>

      {activeTab === "joined" ? (
        <div className="mt-4 space-y-3">
          {joinedEvents.length === 0 ? (
            <div className="rounded-3xl border border-[#B8A1E3]/40 bg-white p-8 text-center text-sm font-semibold text-[#49366E]/75">
              You haven&apos;t joined any cleanup events yet. Pick one from
              Discover Events above!
            </div>
          ) : (
            joinedEvents.map((evt) => {
              const myEntry = evt.participants.find(
                (p) => p.userId === currentUserId,
              );
              const participationLabel = myEntry?.attendanceVerified
                ? evt.status === "Completed"
                  ? "Verified & Rewarded"
                  : "Attendance Verified"
                : myEntry?.beforeAfterSubmitted
                  ? "Photos Submitted"
                  : "Awaiting Check-In";

              return (
                <article
                  key={evt.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B8A1E3]/45 bg-white p-4 shadow-sm transition-all hover:border-[#F5A9C8] sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#F8F4FC] px-2.5 py-0.5 text-[10px] font-extrabold text-[#49366E]">
                        {evt.category}
                      </span>
                      <span className="rounded-full bg-[#FFD166]/45 px-2.5 py-0.5 text-[10px] font-extrabold text-[#302744]">
                        Registration: {myEntry?.registrationStatus ?? "Registered"}
                      </span>
                      <span className="rounded-full bg-[#F5A9C8]/30 px-2.5 py-0.5 text-[10px] font-extrabold text-[#49366E]">
                        {participationLabel}
                      </span>
                    </div>

                    <h3 className="mt-2 truncate text-base font-extrabold text-[#302744]">
                      {evt.name}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#49366E]/80">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarIcon className="h-3.5 w-3.5" />
                        {formatEventDate(evt.date)} ·{" "}
                        {formatEventTime(evt.startTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon className="h-3.5 w-3.5" />
                        {evt.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewEvent(evt)}
                      className="rounded-full bg-gradient-to-r from-[#49366E] to-[#B8A1E3] px-4 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105"
                    >
                      View Event &amp; Verify
                    </button>
                    {evt.status !== "Completed" && evt.status !== "Cancelled" && (
                      <button
                        type="button"
                        onClick={() => onLeaveEvent(evt.id)}
                        className="rounded-full border border-[#B8A1E3]/70 px-3.5 py-2 text-xs font-bold text-[#49366E] hover:bg-rose-50 hover:text-rose-700"
                      >
                        Leave
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3.5">
          {createdEvents.length === 0 ? (
            <div className="rounded-3xl border border-[#B8A1E3]/40 bg-white p-8 text-center text-sm font-semibold text-[#49366E]/75">
              You haven&apos;t organized an event yet. Click{" "}
              <strong>+ Create Event</strong> to launch a neighbourhood cleanup!
            </div>
          ) : (
            createdEvents.map((evt) => {
              const isOrganizer =
                evt.organizerId === currentUserId || evt.isCreatedByCurrentUser;
              const isClosed =
                evt.status === "Completed" || evt.status === "Cancelled";

              return (
                <article
                  key={evt.id}
                  className="rounded-3xl border border-[#B8A1E3]/45 bg-white p-5 shadow-sm transition-all hover:border-[#F5A9C8]"
                >
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#49366E] px-2.5 py-0.5 text-[10px] font-extrabold text-[#FFD166]">
                          Organizer
                        </span>
                        <span className="rounded-full bg-[#F5A9C8]/35 px-2.5 py-0.5 text-[10px] font-extrabold text-[#49366E]">
                          {evt.status}
                        </span>
                        <span className="rounded-full bg-[#F8F4FC] px-2.5 py-0.5 text-[10px] font-bold text-[#49366E]">
                          {evt.category}
                        </span>
                      </div>

                      <h3 className="mt-2 text-base font-extrabold text-[#302744]">
                        {evt.name}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#49366E]/80">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {formatEventDate(evt.date)} ·{" "}
                          {formatEventTime(evt.startTime)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPinIcon className="h-3.5 w-3.5" />
                          {evt.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#302744]">
                          <UsersIcon className="h-3.5 w-3.5 text-[#F5A9C8]" />
                          {evt.participants.length}/{evt.maxParticipants}{" "}
                          participants
                        </span>
                      </div>
                    </div>

                    {evt.status === "Pending Approval" && isOrganizer && (
                      <button
                        type="button"
                        onClick={() => onPublishEvent(evt.id)}
                        className="shrink-0 rounded-full bg-[#FFD166] px-4 py-1.5 text-xs font-black text-[#302744] shadow-xs hover:brightness-95"
                      >
                        Approve &amp; Publish
                      </button>
                    )}
                  </div>

                  {/* Organizer Controls (only shown to event organizer) */}
                  {isOrganizer && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F8F4FC] pt-3.5">
                      <button
                        type="button"
                        onClick={() => onViewEvent(evt)}
                        className="rounded-full border border-[#B8A1E3]/70 bg-white px-3.5 py-1.5 text-xs font-bold text-[#49366E] hover:bg-[#F8F4FC]"
                      >
                        View Event
                      </button>

                      {!isClosed && (
                        <button
                          type="button"
                          onClick={() => onEditEvent(evt)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#B8A1E3]/70 bg-white px-3.5 py-1.5 text-xs font-bold text-[#49366E] hover:bg-[#F8F4FC]"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                          <span>Edit Event</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onViewParticipants(evt)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#B8A1E3]/70 bg-[#F8F4FC] px-3.5 py-1.5 text-xs font-bold text-[#49366E] hover:bg-[#B8A1E3]/25"
                      >
                        <UsersIcon className="h-3.5 w-3.5" />
                        <span>View Participants</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onShareEvent(evt)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#B8A1E3]/70 bg-white px-3.5 py-1.5 text-xs font-bold text-[#49366E] hover:bg-[#F8F4FC]"
                      >
                        <ShareIcon className="h-3.5 w-3.5" />
                        <span>Share Event</span>
                      </button>

                      {!isClosed && (
                        <>
                          <button
                            type="button"
                            onClick={() => onCompleteEventDirect(evt)}
                            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#49366E] to-[#F5A9C8] px-4 py-1.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105"
                          >
                            <CheckIcon className="h-3.5 w-3.5" />
                            <span>Mark Event as Completed</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onCancelEvent(evt.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <TrashCancelIcon className="h-3.5 w-3.5" />
                            <span>Cancel Event</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}

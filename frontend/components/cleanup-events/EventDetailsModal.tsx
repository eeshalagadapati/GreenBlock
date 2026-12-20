"use client";

import { useState, type ChangeEvent } from "react";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  MapPinIcon,
  UsersIcon,
} from "@frontend/components/ecoera/EcoIcons";
import {
  formatEventDate,
  formatEventTime,
  XP_REWARDS,
} from "@frontend/lib/cleanup-events/sample-data";
import type { CleanupEvent } from "@shared/types/cleanup-events";
import {
  CameraIcon,
  CategoryPoster,
  QrCodeIcon,
  StarBoltIcon,
} from "./CleanupIcons";

interface EventDetailsModalProps {
  event: CleanupEvent | null;
  currentUserId: string;
  onClose: () => void;
  onJoinEvent: (eventId: string) => void;
  onQrCheckIn: (eventId: string) => void;
  onSubmitProofPhotos: (
    eventId: string,
    beforeLabel: string,
    afterLabel: string,
  ) => void;
}

export function EventDetailsModal({
  event,
  currentUserId,
  onClose,
  onJoinEvent,
  onQrCheckIn,
  onSubmitProofPhotos,
}: EventDetailsModalProps) {
  const [beforeLabel, setBeforeLabel] = useState("cleanup-before.jpg");
  const [afterLabel, setAfterLabel] = useState("cleanup-after.jpg");

  if (!event) return null;

  const participantRecord = event.participants.find(
    (p) => p.userId === currentUserId,
  );
  const isJoined = Boolean(participantRecord);
  const availableSlots = Math.max(
    0,
    event.maxParticipants - event.participants.length,
  );
  const isClosed =
    event.status === "Completed" ||
    event.status === "Cancelled" ||
    event.status === "Pending Approval";

  const handleBeforeFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setBeforeLabel(file.name);
  };

  const handleAfterFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAfterLabel(file.name);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-details-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close event details"
        onClick={onClose}
        className="absolute inset-0 bg-[#302744]/65 backdrop-blur-sm"
      />

      <div className="relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#B8A1E3]/50 bg-white shadow-2xl">
        {/* Banner */}
        <div className="relative">
          <CategoryPoster
            category={event.category}
            posterImageUrl={event.posterImageUrl}
            alt={`${event.name} banner`}
            className="h-48 w-full sm:h-56"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-full bg-[#302744]/55 p-2 text-white backdrop-blur-md transition-colors hover:bg-[#302744]/80"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold text-[#49366E] shadow-sm">
              {event.category}
            </span>
            <span className="rounded-full bg-[#FFD166] px-3 py-1 text-[11px] font-black text-[#302744] shadow-sm">
              {event.status}
            </span>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {/* Header & Description */}
          <div>
            <h2
              id="event-details-modal-title"
              className="text-xl font-black tracking-tight text-[#302744] sm:text-2xl"
            >
              {event.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#302744]/80">
              {event.description}
            </p>
          </div>

          {/* Info Grid */}
          <div className="grid gap-3 rounded-2xl border border-[#B8A1E3]/40 bg-[#F8F4FC] p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#49366E]" />
              <div>
                <span className="block font-bold text-[#49366E]">
                  Exact Location
                </span>
                <span className="font-semibold text-[#302744]">
                  {event.location}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#49366E]" />
              <div>
                <span className="block font-bold text-[#49366E]">
                  Date &amp; Time
                </span>
                <span className="font-semibold text-[#302744]">
                  {formatEventDate(event.date)} ·{" "}
                  {formatEventTime(event.startTime)} ({event.duration})
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <UsersIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#49366E]" />
              <div>
                <span className="block font-bold text-[#49366E]">
                  Capacity &amp; Slots
                </span>
                <span className="font-semibold text-[#302744]">
                  {event.participants.length} joined · {availableSlots} slots
                  available (Max {event.maxParticipants})
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#49366E]" />
              <div>
                <span className="block font-bold text-[#49366E]">
                  Organizer Details
                </span>
                <span className="font-semibold text-[#302744]">
                  {event.organizerName} · {event.organizerContact}
                </span>
              </div>
            </div>
          </div>

          {/* XP Rewards Breakdown (Section 8) */}
          <div className="rounded-2xl border border-[#FFD166]/70 bg-gradient-to-r from-[#FFFBEB] via-[#FFF5FA] to-[#F8F4FC] p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#49366E]">
              <StarBoltIcon className="h-4 w-4 text-[#FFD166]" />
              <span>Verified Cleanup XP Rewards</span>
            </div>
            <div className="mt-2.5 grid gap-2 text-xs font-semibold text-[#302744] sm:grid-cols-3">
              <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-[#FFD166]/50">
                <span className="block text-[#49366E]/70">Registration</span>
                <span className="font-black text-[#49366E]">
                  +{XP_REWARDS.JOIN_REGISTRATION} XP
                </span>
              </div>
              <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-[#FFD166]/50">
                <span className="block text-[#49366E]/70">
                  Verified Completion
                </span>
                <span className="font-black text-[#49366E]">
                  +{XP_REWARDS.VERIFIED_COMPLETION} XP
                </span>
              </div>
              <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-[#FFD166]/50">
                <span className="block text-[#49366E]/70">
                  5+ kg Waste Bonus
                </span>
                <span className="font-black text-[#49366E]">
                  +{XP_REWARDS.WASTE_5KG_BONUS} XP
                </span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#49366E]/75">
              Completion XP is awarded only after organizer attendance &amp;
              cleanup verification (no duplicate payouts).
            </p>
          </div>

          {/* Instructions for Participants */}
          <div>
            <h3 className="text-sm font-extrabold text-[#302744]">
              Instructions for Participants
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-[#302744]/85">
              {event.instructions.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#49366E]" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Verification Panel for Joined Participants (Section 9) */}
          {participantRecord && event.status !== "Cancelled" && (
            <div className="rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#49366E]">
                  <QrCodeIcon className="h-4 w-4" />
                  <span>Participant Verification &amp; Check-In</span>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#49366E] ring-1 ring-[#B8A1E3]/60">
                  Status: {participantRecord.registrationStatus}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#49366E]/70">
                    Event QR Check-In Code
                  </span>
                  <span className="font-mono text-sm font-black text-[#49366E]">
                    {event.checkInCode}
                  </span>
                </div>

                {participantRecord.attendanceVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD166]/45 px-3 py-1.5 text-xs font-extrabold text-[#302744]">
                    <CheckIcon className="h-3.5 w-3.5" />
                    Attendance Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onQrCheckIn(event.id)}
                    className="rounded-full bg-gradient-to-r from-[#49366E] to-[#B8A1E3] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:brightness-105"
                  >
                    Simulate QR Check-In
                  </button>
                )}
              </div>

              {/* Before / After Cleanup Photos */}
              <div className="mt-3 rounded-xl bg-white p-3">
                <p className="text-xs font-bold text-[#302744]">
                  Before &amp; After Cleanup Photos
                </p>
                {participantRecord.beforeAfterSubmitted ? (
                  <p className="mt-1 text-xs font-semibold text-[#49366E]">
                    ✓ Submitted ({participantRecord.beforePhotoLabel ?? "before.jpg"} &amp;{" "}
                    {participantRecord.afterPhotoLabel ?? "after.jpg"}) — ready
                    for organizer completion review.
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F8F4FC] px-3 py-1.5 text-[11px] font-bold text-[#49366E] ring-1 ring-[#B8A1E3]/60">
                      <CameraIcon className="h-3.5 w-3.5" />
                      <span>Before: {beforeLabel}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleBeforeFile}
                        className="sr-only"
                      />
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F8F4FC] px-3 py-1.5 text-[11px] font-bold text-[#49366E] ring-1 ring-[#B8A1E3]/60">
                      <CameraIcon className="h-3.5 w-3.5" />
                      <span>After: {afterLabel}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAfterFile}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onSubmitProofPhotos(event.id, beforeLabel, afterLabel)
                      }
                      className="rounded-full bg-[#F5A9C8] px-3.5 py-1.5 text-[11px] font-extrabold text-[#302744] hover:brightness-95"
                    >
                      Submit Proof
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Participants List */}
          <div>
            <h3 className="text-sm font-extrabold text-[#302744]">
              Registered Participants ({event.participants.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {event.participants.map((p) => (
                <span
                  key={p.userId}
                  className="inline-flex items-center gap-2 rounded-full border border-[#B8A1E3]/50 bg-[#F8F4FC] px-3 py-1 text-xs font-semibold text-[#302744]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#49366E] text-[9px] font-extrabold text-white">
                    {p.initials}
                  </span>
                  <span>{p.name}</span>
                  {p.attendanceVerified && (
                    <span className="text-[10px] font-extrabold text-[#49366E]">
                      ✓
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Footer CTA */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#F8F4FC] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#B8A1E3]/70 px-5 py-2 text-xs font-bold text-[#49366E]"
            >
              Close
            </button>

            {isJoined ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F4FC] px-5 py-2 text-xs font-extrabold text-[#49366E] ring-1 ring-[#B8A1E3]">
                <CheckIcon className="h-3.5 w-3.5" />
                Already Joined
              </span>
            ) : (
              <button
                type="button"
                disabled={availableSlots === 0 || isClosed}
                onClick={() => onJoinEvent(event.id)}
                className={`rounded-full px-6 py-2 text-xs font-extrabold ${
                  availableSlots === 0 || isClosed
                    ? "cursor-not-allowed bg-slate-100 text-slate-400"
                    : "bg-gradient-to-r from-[#49366E] to-[#F5A9C8] text-white shadow-md hover:brightness-105"
                }`}
              >
                {isClosed
                  ? event.status
                  : availableSlots === 0
                    ? "Event Full"
                    : "Join Event"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

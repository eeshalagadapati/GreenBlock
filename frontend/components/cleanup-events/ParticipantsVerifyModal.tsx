"use client";

import { useState } from "react";
import { CheckIcon, CloseIcon } from "@frontend/components/ecoera/EcoIcons";
import type { CleanupEvent } from "@shared/types/cleanup-events";
import { QrCodeIcon, StarBoltIcon } from "./CleanupIcons";

interface ParticipantsVerifyModalProps {
  event: CleanupEvent | null;
  onClose: () => void;
  onToggleParticipantVerification: (eventId: string, userId: string) => void;
  onCompleteEvent: (eventId: string, wasteCollectedKg: number) => void;
}

export function ParticipantsVerifyModal({
  event,
  onClose,
  onToggleParticipantVerification,
  onCompleteEvent,
}: ParticipantsVerifyModalProps) {
  const [wasteInput, setWasteInput] = useState(
    String(event?.totalWasteCollectedKg || 18),
  );

  if (!event) return null;

  const verifiedCount = event.participants.filter(
    (p) => p.attendanceVerified,
  ).length;
  const isCompleted = event.status === "Completed";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-participants-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close participants verification"
        onClick={onClose}
        className="absolute inset-0 bg-[#302744]/65 backdrop-blur-sm"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#B8A1E3]/50 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F4FC] px-3 py-1 text-[11px] font-extrabold text-[#49366E]">
              <QrCodeIcon className="h-3.5 w-3.5" />
              Organizer Verification · {event.checkInCode}
            </span>
            <h3
              id="verify-participants-title"
              className="mt-2 text-lg font-extrabold text-[#302744]"
            >
              {event.name}
            </h3>
            <p className="text-xs font-semibold text-[#49366E]/75">
              {verifiedCount} of {event.participants.length} participants
              attendance-verified
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-[#49366E]/60 hover:bg-[#F8F4FC]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Participant checklist */}
        <ul className="mt-4 space-y-2.5">
          {event.participants.map((p) => (
            <li
              key={p.userId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B8A1E3]/40 bg-[#F8F4FC]/70 p-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#49366E] text-xs font-extrabold text-white">
                  {p.initials}
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#302744]">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-[#49366E]/75">
                    {p.neighbourhood} ·{" "}
                    {p.beforeAfterSubmitted
                      ? "Before/After photos submitted"
                      : "Awaiting photos"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isCompleted}
                onClick={() =>
                  onToggleParticipantVerification(event.id, p.userId)
                }
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  p.attendanceVerified
                    ? "bg-[#FFD166] text-[#302744]"
                    : "border border-[#B8A1E3] bg-white text-[#49366E] hover:bg-[#F5A9C8]/25"
                } ${isCompleted ? "opacity-80" : ""}`}
              >
                <CheckIcon className="h-3.5 w-3.5" />
                <span>
                  {p.attendanceVerified ? "Verified" : "Verify Attendance"}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* Completion & Waste Weight Confirmation */}
        <div className="mt-5 rounded-2xl border border-[#FFD166]/70 bg-gradient-to-r from-[#FFFBEB] to-[#FFF5FA] p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#49366E]">
            <StarBoltIcon className="h-4 w-4 text-[#FFD166]" />
            <span>Confirm Event Completion &amp; Verified Waste</span>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <label
                htmlFor="verified-waste-kg"
                className="block text-[11px] font-bold text-[#302744]"
              >
                Total Verified Waste Collected (kg)
              </label>
              <input
                id="verified-waste-kg"
                type="number"
                min={1}
                max={2000}
                disabled={isCompleted}
                value={wasteInput}
                onChange={(e) => setWasteInput(e.target.value)}
                className="mt-1 w-36 rounded-xl border border-[#B8A1E3] bg-white px-3 py-2 text-xs font-bold text-[#302744] focus:border-[#49366E] focus:outline-none"
              />
            </div>

            {isCompleted ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#49366E] px-4 py-2 text-xs font-extrabold text-[#FFD166]">
                <CheckIcon className="h-3.5 w-3.5" />
                Completed &amp; XP Awarded
              </span>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onCompleteEvent(event.id, Math.max(1, Number(wasteInput) || 5))
                }
                className="rounded-full bg-gradient-to-r from-[#49366E] to-[#F5A9C8] px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-105"
              >
                Mark Event as Completed
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

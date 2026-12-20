"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { CloseIcon } from "@frontend/components/ecoera/EcoIcons";
import {
  CLEANUP_CATEGORIES,
  CURRENT_CLEANUP_USER,
} from "@frontend/lib/cleanup-events/sample-data";
import type {
  CleanupCategory,
  CleanupEvent,
  CreateEventInput,
} from "@shared/types/cleanup-events";
import { CameraIcon, CategoryPoster } from "./CleanupIcons";

interface CreateEventModalProps {
  isOpen: boolean;
  editingEvent: CleanupEvent | null;
  onClose: () => void;
  onSubmit: (input: CreateEventInput, editingEventId?: string) => void;
}

interface FormErrors {
  name?: string;
  description?: string;
  location?: string;
  date?: string;
  startTime?: string;
  duration?: string;
  maxParticipants?: string;
  organizerContact?: string;
}

export function CreateEventModal({
  isOpen,
  editingEvent,
  onClose,
  onSubmit,
}: CreateEventModalProps) {
  const [name, setName] = useState(editingEvent?.name ?? "");
  const [description, setDescription] = useState(
    editingEvent?.description ?? "",
  );
  const [category, setCategory] = useState<CleanupCategory>(
    editingEvent?.category ?? "Park Cleanup",
  );
  const [location, setLocation] = useState(editingEvent?.location ?? "");
  const [date, setDate] = useState(editingEvent?.date ?? "2026-12-29");
  const [startTime, setStartTime] = useState(
    editingEvent?.startTime ?? "08:00",
  );
  const [duration, setDuration] = useState(
    editingEvent?.duration ?? "2.5 hours",
  );
  const [maxParticipants, setMaxParticipants] = useState(
    String(editingEvent?.maxParticipants ?? 25),
  );
  const [organizerContact, setOrganizerContact] = useState(
    editingEvent?.organizerContact ?? CURRENT_CLEANUP_USER.contact,
  );
  const [posterImageUrl, setPosterImageUrl] = useState<string | undefined>(
    editingEvent?.posterImageUrl,
  );
  const [posterFileName, setPosterFileName] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});

  if (!isOpen) return null;

  const handlePosterUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPosterFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPosterImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (name.trim().length < 4) {
      nextErrors.name = "Please enter an event name (at least 4 characters).";
    }
    if (description.trim().length < 12) {
      nextErrors.description =
        "Please describe the cleanup plan (at least 12 characters).";
    }
    if (location.trim().length < 4) {
      nextErrors.location = "Please provide a specific cleanup location.";
    }
    if (!date) {
      nextErrors.date = "Please select an event date.";
    }
    if (!startTime) {
      nextErrors.startTime = "Please choose a starting time.";
    }
    if (!duration.trim()) {
      nextErrors.duration = "Please specify the expected duration.";
    }

    const cap = Number(maxParticipants);
    if (!Number.isFinite(cap) || cap < 2 || cap > 500) {
      nextErrors.maxParticipants =
        "Maximum participants must be between 2 and 500.";
    }
    if (organizerContact.trim().length < 5) {
      nextErrors.organizerContact =
        "Please enter valid organizer email or phone contact.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit(
      {
        name: name.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        date,
        startTime,
        duration: duration.trim(),
        maxParticipants: Number(maxParticipants),
        posterImageUrl,
        organizerContact: organizerContact.trim(),
      },
      editingEvent?.id,
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close event form"
        onClick={onClose}
        className="absolute inset-0 bg-[#302744]/65 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#B8A1E3]/50 bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#F8F4FC] bg-gradient-to-r from-[#49366E] via-[#6B4E9B] to-[#F5A9C8] px-6 py-4 text-white">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFD166]">
              {editingEvent ? "Update Your Initiative" : "Organize With GreenBlock"}
            </span>
            <h2
              id="create-event-modal-title"
              className="text-lg font-extrabold tracking-tight sm:text-xl"
            >
              {editingEvent ? "Edit Cleanup Event" : "Create Cleanup Event"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Poster preview + upload */}
          <div className="overflow-hidden rounded-2xl border border-[#B8A1E3]/50 bg-[#F8F4FC]">
            <CategoryPoster
              category={category}
              posterImageUrl={posterImageUrl}
              alt="Event poster preview"
              className="h-36 w-full"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <span className="text-xs font-semibold text-[#49366E]">
                {posterFileName
                  ? `Uploaded: ${posterFileName}`
                  : "Upload custom poster or use themed category banner"}
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#49366E] shadow-xs ring-1 ring-[#B8A1E3]/60 hover:bg-[#F5A9C8]/20">
                <CameraIcon className="h-3.5 w-3.5" />
                <span>Upload Poster</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePosterUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Event Name */}
          <div>
            <label
              htmlFor="ce-name"
              className="block text-xs font-bold text-[#302744]"
            >
              Event Name *
            </label>
            <input
              id="ce-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Maple Lane Zero-Plastic Morning Sweep"
              className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3.5 py-2.5 text-xs font-medium text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-[11px] font-semibold text-rose-600">
                {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="ce-desc"
              className="block text-xs font-bold text-[#302744]"
            >
              Event Description *
            </label>
            <textarea
              id="ce-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the target area, goals, and what volunteers should expect..."
              className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3.5 py-2.5 text-xs font-medium text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-[11px] font-semibold text-rose-600">
                {errors.description}
              </p>
            )}
          </div>

          {/* Category + Location */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ce-category"
                className="block text-xs font-bold text-[#302744]"
              >
                Cleanup Category *
              </label>
              <select
                id="ce-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CleanupCategory)}
                className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3.5 py-2.5 text-xs font-semibold text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
              >
                {CLEANUP_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ce-location"
                className="block text-xs font-bold text-[#302744]"
              >
                Event Location *
              </label>
              <input
                id="ce-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Oak Park Gazebo, Maple Ave"
                className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3.5 py-2.5 text-xs font-medium text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
              />
              {errors.location && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.location}
                </p>
              )}
            </div>
          </div>

          {/* Date, Start Time, Duration, Max Participants */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="ce-date"
                className="block text-xs font-bold text-[#302744]"
              >
                Date *
              </label>
              <input
                id="ce-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3 py-2.5 text-xs font-semibold text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
              />
              {errors.date && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ce-time"
                className="block text-xs font-bold text-[#302744]"
              >
                Starting Time *
              </label>
              <input
                id="ce-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3 py-2.5 text-xs font-semibold text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
              />
              {errors.startTime && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.startTime}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ce-duration"
                className="block text-xs font-bold text-[#302744]"
              >
                Expected Duration *
              </label>
              <input
                id="ce-duration"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 2 hours"
                className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3 py-2.5 text-xs font-medium text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
              />
              {errors.duration && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.duration}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ce-max"
                className="block text-xs font-bold text-[#302744]"
              >
                Max Participants *
              </label>
              <input
                id="ce-max"
                type="number"
                min={2}
                max={500}
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3 py-2.5 text-xs font-semibold text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
              />
              {errors.maxParticipants && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.maxParticipants}
                </p>
              )}
            </div>
          </div>

          {/* Organizer Contact Information */}
          <div>
            <label
              htmlFor="ce-contact"
              className="block text-xs font-bold text-[#302744]"
            >
              Organizer Contact Information *
            </label>
            <input
              id="ce-contact"
              type="text"
              value={organizerContact}
              onChange={(e) => setOrganizerContact(e.target.value)}
              placeholder="Email or phone number for participant coordination"
              className="mt-1 w-full rounded-2xl border border-[#B8A1E3]/60 bg-[#F8F4FC]/60 px-3.5 py-2.5 text-xs font-medium text-[#302744] focus:border-[#49366E] focus:bg-white focus:outline-none"
            />
            {errors.organizerContact && (
              <p className="mt-1 text-[11px] font-semibold text-rose-600">
                {errors.organizerContact}
              </p>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#F8F4FC] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#B8A1E3]/70 bg-white px-5 py-2.5 text-xs font-bold text-[#49366E] hover:bg-[#F8F4FC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#49366E] via-[#7B52AB] to-[#F5A9C8] px-6 py-2.5 text-xs font-extrabold text-white shadow-md transition-all hover:brightness-105"
            >
              {editingEvent ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import type { UserProfile } from "@shared/types/profile";

interface ProfileOverviewProps {
  profile: UserProfile;
  isEditing: boolean;
  onOpenEdit: () => void;
  onCloseEdit: () => void;
  onSaveProfile: (updated: Partial<UserProfile>) => void;
}

export function ProfileOverview({
  profile,
  isEditing,
  onOpenEdit,
  onCloseEdit,
  onSaveProfile,
}: ProfileOverviewProps) {
  const [username, setUsername] = useState(profile.username);
  const [email, setEmail] = useState(profile.email);
  const [location, setLocation] = useState(profile.location);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");

  const handleOpen = () => {
    setUsername(profile.username);
    setEmail(profile.email);
    setLocation(profile.location);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl ?? "");
    onOpenEdit();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = username.trim() || profile.username;
    const parts = trimmedName.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : trimmedName.slice(0, 2).toUpperCase();

    onSaveProfile({
      username: trimmedName,
      fullName: trimmedName,
      email: email.trim() || profile.email,
      location: location.trim() || profile.location,
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim() || null,
      initials,
    });
    onCloseEdit();
  };

  return (
    <>
      <section
        aria-label="Profile Overview"
        className="relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-gradient-to-br from-white/85 via-[#F0FDF4]/90 to-emerald-100/70 p-6 shadow-[0_20px_50px_-15px_rgba(20,83,45,0.16)] backdrop-blur-xl sm:p-7"
      >
        {/* Decorative 3D-style floating eco orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gradient-to-br from-[#10B981]/25 via-[#A3E635]/30 to-transparent blur-xl"
        />
        <div
          aria-hidden="true"
          className="eco-float pointer-events-none absolute right-6 top-6 hidden h-20 w-20 items-center justify-center rounded-full border border-emerald-500/20 bg-gradient-to-br from-[#14532D]/10 to-[#10B981]/20 shadow-inner sm:flex"
        >
          <div className="eco-spin-slow flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-[#10B981]/50">
            <span className="text-2xl" role="img" aria-label="Earth">
              🌍
            </span>
          </div>
        </div>

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="eco-pulse-glow relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#14532D] via-[#166534] to-[#10B981] text-2xl font-bold text-white shadow-lg ring-4 ring-white/80">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={profile.username}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.initials
              )}
            </div>

            {/* Info */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold tracking-tight text-[#14291D]">
                  {profile.username}
                </h2>
                <span className="rounded-full bg-[#14532D] px-3 py-0.5 text-xs font-semibold text-[#A3E635]">
                  Level {profile.level}
                </span>
              </div>
              <p className="max-w-xl text-sm text-[#14291D]/80">{profile.bio}</p>

              <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-[#14532D]/75">
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#10B981]">✉</span> {profile.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#10B981]">📍</span> {profile.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[#10B981]">🗓</span> Member since{" "}
                  {profile.memberSince}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleOpen}
              className="inline-flex items-center gap-2 rounded-full bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:bg-[#166534] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
            >
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </section>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4">
              <h3
                id="edit-profile-title"
                className="text-lg font-bold text-[#14291D]"
              >
                Edit Profile
              </h3>
              <button
                type="button"
                onClick={onCloseEdit}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291D]">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#F0FDF4]/60 px-3.5 py-2 text-sm text-[#14291D] focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291D]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#F0FDF4]/60 px-3.5 py-2 text-sm text-[#14291D] focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291D]">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#F0FDF4]/60 px-3.5 py-2 text-sm text-[#14291D] focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291D]">
                  Profile Picture URL (optional)
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#F0FDF4]/60 px-3.5 py-2 text-sm text-[#14291D] focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291D]">
                  Bio
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-[#F0FDF4]/60 px-3.5 py-2 text-sm text-[#14291D] focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onCloseEdit}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#14532D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

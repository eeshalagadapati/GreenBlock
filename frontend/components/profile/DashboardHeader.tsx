"use client";

import { useState } from "react";
import { LeafMarkIcon } from "@frontend/components/icons";
import type { UserProfile } from "@shared/types/profile";

interface DashboardHeaderProps {
  profile: UserProfile;
  onEditProfileClick: () => void;
}

const SAMPLE_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Badge Progress: Eco Streak Master",
    detail: "You are 4 days away from unlocking your 30-day streak!",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Maple Ave Cleanup Verified",
    detail: "+150 XP added to your Greenblock profile.",
    time: "2d ago",
    unread: false,
  },
];

export function DashboardHeader({
  profile,
  onEditProfileClick,
}: DashboardHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [publicProfile, setPublicProfile] = useState(true);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-900/10 bg-white/75 px-4 py-3.5 shadow-[0_8px_30px_rgba(20,83,45,0.06)] backdrop-blur-md sm:px-6">
      {/* Left: GreenBlock Logo & Welcome */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#14532D] to-[#10B981] text-white shadow-md shadow-emerald-900/20">
          <LeafMarkIcon className="h-6 w-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
              GREENBLOCK
            </span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
            <span className="text-xs font-medium text-[#14532D]/70">
              Together, We Grow a Greener Tomorrow.
            </span>
          </div>
          <h1 className="text-base font-bold tracking-tight text-[#14291D] sm:text-lg">
            GREENBLOCK – Small Actions. Greener Neighbourhoods. Better Tomorrow.
          </h1>
          <p className="text-xs font-medium text-[#14532D]/75">
            Welcome back, {profile.username}!
          </p>
        </div>
      </div>

      {/* Right: Notification, Settings, Avatar */}
      <div className="flex items-center gap-2.5">
        {/* Notification Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((v) => !v);
              setShowSettings(false);
            }}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-emerald-900/10 bg-white text-[#14532D] transition hover:bg-[#F0FDF4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-emerald-900/10 bg-white p-3.5 shadow-xl sm:w-80">
              <div className="flex items-center justify-between pb-2">
                <span className="text-sm font-bold text-[#14291D]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-semibold text-[#10B981] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl p-2.5 text-xs ${
                      item.unread
                        ? "bg-[#F0FDF4] text-[#14291D]"
                        : "bg-slate-50 text-slate-600"
                    }`}
                  >
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-0.5 opacity-80">{item.detail}</p>
                    <p className="mt-1 text-[10px] opacity-60">{item.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowSettings((v) => !v);
              setShowNotifications(false);
            }}
            aria-label="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-900/10 bg-white text-[#14532D] transition hover:bg-[#F0FDF4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          {showSettings && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-emerald-900/10 bg-white p-3.5 shadow-xl">
              <p className="pb-2 text-sm font-bold text-[#14291D]">
                Quick Settings
              </p>
              <div className="space-y-2.5 text-xs text-[#14291D]">
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Email Impact Digest</span>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="h-4 w-4 accent-[#10B981]"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Public Eco Profile</span>
                  <input
                    type="checkbox"
                    checked={publicProfile}
                    onChange={(e) => setPublicProfile(e.target.checked)}
                    className="h-4 w-4 accent-[#10B981]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettings(false);
                    onEditProfileClick();
                  }}
                  className="mt-1 w-full rounded-xl bg-[#F0FDF4] py-2 font-semibold text-[#14532D] transition hover:bg-emerald-100"
                >
                  Edit Profile Details
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <button
          type="button"
          onClick={onEditProfileClick}
          title="Edit Profile"
          className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#14532D] to-[#10B981] text-xs font-bold text-white ring-2 ring-[#A3E635]/70 transition hover:scale-105"
        >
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
        </button>
      </div>
    </header>
  );
}

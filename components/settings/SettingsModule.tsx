"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type ThemeMode = "light" | "dark" | "system";
type FontSize = "small" | "medium" | "large";

export function applyGlobalTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
  } else if (mode === "light") {
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
  } else {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.classList.toggle("dark", prefersDark);
    root.setAttribute("data-theme", prefersDark ? "dark" : "light");
  }
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-[#172B3A] dark:bg-[#D2ED72]" : "bg-slate-300 dark:bg-slate-600"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform dark:bg-[#172B3A] ${
          checked ? "translate-x-4.5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export function SettingsModule() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [accent, setAccent] = useState("#D2ED72");
  const [fontSize, setFontSize] = useState<FontSize>("medium");
  const [reducedMotion, setReducedMotion] = useState(false);

  const [notifications, setNotifications] = useState({
    reportStatus: true,
    issueResolution: true,
    escalation: true,
    communityActivity: true,
    feedbackReminders: true,
  });

  const [userEmail, setUserEmail] = useState("Not signed in");
  const [displayName, setDisplayName] = useState("Maya Patel");
  const [editingName, setEditingName] = useState(false);
  const [showPasswordBox, setShowPasswordBox] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [profileVisibility, setProfileVisibility] = useState<"Public" | "Private">("Public");
  const [locationSharing, setLocationSharing] = useState(true);
  const [showPrivacyInfo, setShowPrivacyInfo] = useState(false);

  useEffect(() => {
    const savedTheme = (localStorage.getItem("gb_theme") as ThemeMode) || "light";
    const savedAccent = localStorage.getItem("gb_accent") || "#D2ED72";
    const savedFont = (localStorage.getItem("gb_font_size") as FontSize) || "medium";
    const savedMotion = localStorage.getItem("gb_reduced_motion") === "true";
    const savedNotifs = localStorage.getItem("gb_notifications");
    const savedVis = (localStorage.getItem("gb_profile_visibility") as "Public" | "Private") || "Public";
    const savedLoc = localStorage.getItem("gb_location_sharing") !== "false";

    setTheme(savedTheme);
    setAccent(savedAccent);
    setFontSize(savedFont);
    setReducedMotion(savedMotion);
    setProfileVisibility(savedVis);
    setLocationSharing(savedLoc);
    if (savedNotifs) {
      try {
        setNotifications(JSON.parse(savedNotifs));
      } catch {}
    }

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setUserEmail(data.user.email);
    });
  }, []);

  const handleThemeChange = (mode: ThemeMode) => {
    setTheme(mode);
    localStorage.setItem("gb_theme", mode);
    applyGlobalTheme(mode);
  };

  const handleAccentChange = (color: string) => {
    setAccent(color);
    localStorage.setItem("gb_accent", color);
    document.documentElement.style.setProperty("--gb-lime", color);
  };

  const handleFontSizeChange = (size: FontSize) => {
    setFontSize(size);
    localStorage.setItem("gb_font_size", size);
    document.documentElement.style.fontSize =
      size === "small" ? "14px" : size === "large" ? "18px" : "16px";
  };

  const handleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    localStorage.setItem("gb_reduced_motion", String(next));
  };

  const toggleNotif = (key: keyof typeof notifications) => {
    setNotifications((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem("gb_notifications", JSON.stringify(next));
      return next;
    });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (newPassword.length < 6) {
      setStatusMsg("Password must be at least 6 characters.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setStatusMsg(error.message);
    } else {
      setStatusMsg("Password updated.");
      setNewPassword("");
      setShowPasswordBox(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail("Not signed in");
    setStatusMsg("Logged out.");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2 text-[var(--gb-ink)]">
      {/* Header */}
      <div className="border-b border-[var(--gb-border)] pb-4">
        <h2 className="text-xl font-bold tracking-tight">Settings</h2>
        <p className="text-xs text-[var(--gb-muted)]">
          Manage your GreenBlock preferences.
        </p>
      </div>

      {/* APPEARANCE */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--gb-muted)]">
          Appearance
        </h3>
        <div className="divide-y divide-[var(--gb-border)] rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-card)]">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs font-semibold">Theme</p>
              <p className="text-[11px] text-[var(--gb-muted)]">
                Switch between Light, Dark, or System Default
              </p>
            </div>
            <select
              aria-label="Theme"
              value={theme}
              onChange={(e) => handleThemeChange(e.target.value as ThemeMode)}
              className="rounded-lg border border-[var(--gb-border)] bg-[var(--gb-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--gb-ink)]"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System Default</option>
            </select>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs font-semibold">Accent Colour</p>
              <p className="text-[11px] text-[var(--gb-muted)]">
                Highlight colour for active controls
              </p>
            </div>
            <div className="flex items-center gap-2">
              {["#D2ED72", "#A8B99A", "#E99A76"].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Select accent ${c}`}
                  onClick={() => handleAccentChange(c)}
                  className={`h-5 w-5 rounded-full border transition ${
                    accent === c ? "scale-110 ring-2 ring-[var(--gb-ink)]" : "opacity-75"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs font-semibold">Font Size</p>
              <p className="text-[11px] text-[var(--gb-muted)]">
                Adjust base interface text size
              </p>
            </div>
            <select
              aria-label="Font Size"
              value={fontSize}
              onChange={(e) => handleFontSizeChange(e.target.value as FontSize)}
              className="rounded-lg border border-[var(--gb-border)] bg-[var(--gb-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--gb-ink)]"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs font-semibold">Reduced Motion</p>
              <p className="text-[11px] text-[var(--gb-muted)]">
                Minimize UI animations
              </p>
            </div>
            <Toggle
              checked={reducedMotion}
              onChange={handleReducedMotion}
              label="Reduced Motion"
            />
          </div>
        </div>
      </section>

      {/* NOTIFICATIONS */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--gb-muted)]">
          Notifications
        </h3>
        <div className="divide-y divide-[var(--gb-border)] rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-card)]">
          {(
            [
              ["reportStatus", "Report Updates", "Status changes on submitted reports"],
              ["issueResolution", "Resolution Updates", "When an issue is marked for verification"],
              ["escalation", "Escalation Alerts", "Delayed or escalated report notices"],
              ["communityActivity", "Community Activity", "Neighbourhood cleanups and milestones"],
              ["feedbackReminders", "Feedback Reminders", "Prompts after issue resolution"],
            ] as const
          ).map(([key, title, desc]) => (
            <div key={key} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-xs font-semibold">{title}</p>
                <p className="text-[11px] text-[var(--gb-muted)]">{desc}</p>
              </div>
              <Toggle
                checked={notifications[key]}
                onChange={() => toggleNotif(key)}
                label={title}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ACCOUNT */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--gb-muted)]">
          Account
        </h3>
        <div className="divide-y divide-[var(--gb-border)] rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-card)]">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs font-semibold">Display Name</p>
              {editingName ? (
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 rounded-lg border border-[var(--gb-border)] bg-[var(--gb-surface)] px-2.5 py-1 text-xs"
                />
              ) : (
                <p className="text-[11px] text-[var(--gb-muted)]">{displayName}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setEditingName((v) => !v)}
              className="rounded-lg border border-[var(--gb-border)] px-3 py-1 text-xs font-semibold hover:bg-[var(--gb-surface)]"
            >
              {editingName ? "Save" : "Edit"}
            </button>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-xs font-semibold">Email Address</p>
            <p className="text-xs text-[var(--gb-muted)]">{userEmail}</p>
          </div>

          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Change Password</p>
              <button
                type="button"
                onClick={() => setShowPasswordBox((v) => !v)}
                className="rounded-lg border border-[var(--gb-border)] px-3 py-1 text-xs font-semibold hover:bg-[var(--gb-surface)]"
              >
                {showPasswordBox ? "Cancel" : "Update"}
              </button>
            </div>
            {showPasswordBox && (
              <form onSubmit={handlePasswordChange} className="mt-2.5 flex gap-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="flex-1 rounded-lg border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#172B3A] px-3 py-1.5 text-xs font-semibold text-[#D2ED72]"
                >
                  Save
                </button>
              </form>
            )}
            {statusMsg && (
              <p className="mt-1.5 text-[11px] font-medium text-emerald-600">
                {statusMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-xs font-semibold">Log Out</p>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-[#E99A76]/25 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-[#E99A76]/40 dark:text-rose-300"
            >
              Log Out
            </button>
          </div>
        </div>
      </section>

      {/* PRIVACY */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--gb-muted)]">
          Privacy
        </h3>
        <div className="divide-y divide-[var(--gb-border)] rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-card)]">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-xs font-semibold">Profile Visibility</p>
            <select
              aria-label="Profile Visibility"
              value={profileVisibility}
              onChange={(e) => {
                const v = e.target.value as "Public" | "Private";
                setProfileVisibility(v);
                localStorage.setItem("gb_profile_visibility", v);
              }}
              className="rounded-lg border border-[var(--gb-border)] bg-[var(--gb-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--gb-ink)]"
            >
              <option value="Public">Public</option>
              <option value="Private">Private</option>
            </select>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-xs font-semibold">Location Sharing</p>
            <Toggle
              checked={locationSharing}
              onChange={() => {
                const next = !locationSharing;
                setLocationSharing(next);
                localStorage.setItem("gb_location_sharing", String(next));
              }}
              label="Location Sharing"
            />
          </div>

          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Data and Privacy</p>
              <button
                type="button"
                onClick={() => setShowPrivacyInfo((v) => !v)}
                className="text-xs font-semibold text-emerald-700 hover:underline dark:text-[#D2ED72]"
              >
                {showPrivacyInfo ? "Hide" : "View Details"}
              </button>
            </div>
            {showPrivacyInfo && (
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--gb-muted)]">
                Your reports and photographs are stored securely in Supabase with
                Row Level Security. Only you can access your personal reports and
                submitted feedback.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--gb-muted)]">
          About
        </h3>
        <div className="divide-y divide-[var(--gb-border)] rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-card)] text-xs">
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-[var(--gb-muted)]">Application</span>
            <span className="font-semibold">GreenBlock</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-[var(--gb-muted)]">Tagline</span>
            <span className="font-medium">Neighbourhoods, Growing Together</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5">
            <span className="text-[var(--gb-muted)]">Version</span>
            <span className="font-mono text-[11px]">0.1.0</span>
          </div>
        </div>
      </section>
    </div>
  );
}

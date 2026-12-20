"use client";

import { useState } from "react";
import {
  AwardIcon,
  BadgeCheckIcon,
  CheckIcon,
  CloseIcon,
  PlusIcon,
  SparkleIcon,
} from "@frontend/components/ecoera/EcoIcons";
import { EcoPageShell } from "@frontend/components/ecoera/EcoPageShell";
import {
  INITIAL_BADGES,
  INITIAL_SHOUTOUTS,
} from "@frontend/lib/ecoera/sample-data";
import type {
  CommunityShoutoutItem,
  EcoBadgeItem,
  RecognitionFilter,
} from "@shared/types/ecoera";

const TIER_STYLES: Record<EcoBadgeItem["tier"], string> = {
  Bronze: "bg-amber-100 text-amber-900 border-amber-300",
  Silver: "bg-slate-100 text-slate-800 border-slate-300",
  Gold: "bg-yellow-100 text-yellow-900 border-yellow-400",
  Platinum: "bg-emerald-100 text-[#064E3B] border-[#10B981]",
};

export function RecognitionPage() {
  const [filter, setFilter] = useState<RecognitionFilter>("all");
  const [selectedBadge, setSelectedBadge] = useState<EcoBadgeItem | null>(null);
  const [shoutouts, setShoutouts] =
    useState<CommunityShoutoutItem[]>(INITIAL_SHOUTOUTS);
  const [showShoutoutModal, setShowShoutoutModal] = useState(false);

  const [draftRecipient, setDraftRecipient] = useState("");
  const [draftCategory, setDraftCategory] = useState("Clean-up Leadership");
  const [draftMessage, setDraftMessage] = useState("");

  const filteredBadges = INITIAL_BADGES.filter((badge) => {
    if (filter === "earned") return badge.earned;
    if (filter === "inProgress") return !badge.earned;
    return true;
  });

  const earnedCount = INITIAL_BADGES.filter((b) => b.earned).length;

  const toggleApplause = (id: string) => {
    setShoutouts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextApplauded = !item.hasApplauded;
        return {
          ...item,
          hasApplauded: nextApplauded,
          applauseCount: Math.max(
            0,
            item.applauseCount + (nextApplauded ? 1 : -1),
          ),
        };
      }),
    );
  };

  const handleAddShoutout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftRecipient.trim() || !draftMessage.trim()) return;

    const parts = draftRecipient.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");

    const newItem: CommunityShoutoutItem = {
      id: `sho-${Date.now()}`,
      recipientName: draftRecipient.trim(),
      recipientInitials: initials || "EC",
      neighbourhood: "Maple Ave",
      fromName: "Maya Patel",
      message: draftMessage.trim(),
      category: draftCategory,
      applauseCount: 1,
      hasApplauded: true,
      timeAgo: "Just now",
    };

    setShoutouts((prev) => [newItem, ...prev]);
    setDraftRecipient("");
    setDraftMessage("");
    setShowShoutoutModal(false);
  };

  return (
    <EcoPageShell
      activeRoute="/recognition"
      badgeText="Badges & Peer Appreciation"
      title="Recognition"
      subtitle="Celebrate verified sustainability milestones, unlock GreenBlock badges, and applaud local champions."
      headerIcon={<AwardIcon className="h-6 w-6 sm:h-7 sm:w-7" />}
      headerAside={
        <div className="flex items-center gap-2.5">
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-white backdrop-blur-md">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
              Badges Unlocked
            </span>
            <span className="text-lg font-extrabold">
              {earnedCount} / {INITIAL_BADGES.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowShoutoutModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#A3E635] px-4 py-2.5 text-xs font-extrabold text-[#064E3B] shadow-md transition-transform hover:scale-[1.02] hover:bg-[#bef264]"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Give Shoutout</span>
          </button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Badges & Achievements Vault */}
        <section aria-label="Badge vault" className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white/90 p-3.5 shadow-sm backdrop-blur-md">
            <h2 className="text-base font-extrabold text-[#14532D]">
              GreenBlock Badges &amp; Milestones
            </h2>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "earned", label: "Earned" },
                  { id: "inProgress", label: "In Progress" },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(tab.id)}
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
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {filteredBadges.map((badge) => {
              const pct = Math.min(
                100,
                Math.round((badge.progress / Math.max(1, badge.target)) * 100),
              );

              return (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => setSelectedBadge(badge)}
                  className={`flex flex-col justify-between rounded-3xl border p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                    badge.earned
                      ? "border-[#10B981]/40 bg-gradient-to-br from-white via-emerald-50/60 to-lime-50/50 shadow-md shadow-emerald-950/[0.05]"
                      : "border-emerald-900/10 bg-white/85 shadow-sm"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${TIER_STYLES[badge.tier]}`}
                      >
                        {badge.tier}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532D]">
                        <SparkleIcon className="h-3 w-3 text-[#10B981]" />+
                        {badge.xpBonus} XP
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                          badge.earned
                            ? "bg-gradient-to-br from-[#14532D] to-[#10B981] text-[#A3E635]"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <BadgeCheckIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-[#14532D]">
                          {badge.name}
                        </h3>
                        <p className="text-[11px] font-semibold text-emerald-700">
                          {badge.earned
                            ? `Earned ${badge.earnedDate}`
                            : `${badge.progress} / ${badge.target} completed`}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      {badge.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Community Shoutouts Wall */}
        <aside className="rounded-3xl border border-emerald-900/10 bg-white/90 p-5 shadow-md shadow-emerald-950/[0.04] backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#14532D]">
                Community Spotlight
              </h2>
              <p className="text-xs text-slate-500">
                Peer shoutouts across Greenblock
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {shoutouts.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-emerald-900/10 bg-[#F0FDF4]/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#14532D] to-[#10B981] text-xs font-extrabold text-white">
                      {item.recipientInitials}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-[#14532D]">
                        {item.recipientName}
                      </p>
                      <p className="text-[10px] font-medium text-emerald-700">
                        {item.neighbourhood} · {item.category}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {item.timeAgo}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  &ldquo;{item.message}&rdquo;
                </p>

                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-500">
                    From {item.fromName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleApplause(item.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      item.hasApplauded
                        ? "bg-[#14532D] text-[#A3E635]"
                        : "border border-emerald-900/15 bg-white text-[#14532D] hover:bg-emerald-50"
                    }`}
                  >
                    <SparkleIcon className="h-3 w-3" />
                    <span>Applaud · {item.applauseCount}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="badge-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close badge modal"
            onClick={() => setSelectedBadge(null)}
            className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#14532D] to-[#10B981] text-[#A3E635]">
                  <BadgeCheckIcon className="h-6 w-6" />
                </div>
                <div>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${TIER_STYLES[selectedBadge.tier]}`}
                  >
                    {selectedBadge.tier} Tier
                  </span>
                  <h3
                    id="badge-detail-title"
                    className="mt-1 text-lg font-extrabold text-[#14532D]"
                  >
                    {selectedBadge.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                aria-label="Close"
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {selectedBadge.description}
            </p>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#F0FDF4] p-3.5 text-xs font-bold text-[#14532D]">
              <span>
                {selectedBadge.earned ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckIcon className="h-4 w-4 text-[#10B981]" />
                    Unlocked on {selectedBadge.earnedDate}
                  </span>
                ) : (
                  `Progress: ${selectedBadge.progress} of ${selectedBadge.target}`
                )}
              </span>
              <span className="text-[#10B981]">
                +{selectedBadge.xpBonus} XP Bonus
              </span>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                className="rounded-full bg-[#14532D] px-5 py-2 text-xs font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Give Shoutout Modal */}
      {showShoutoutModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shoutout-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close shoutout form"
            onClick={() => setShowShoutoutModal(false)}
            className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
          />
          <form
            onSubmit={handleAddShoutout}
            className="relative z-10 w-full max-w-md rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3
                id="shoutout-modal-title"
                className="text-lg font-extrabold text-[#14532D]"
              >
                Send a Community Shoutout
              </h3>
              <button
                type="button"
                onClick={() => setShowShoutoutModal(false)}
                aria-label="Close"
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Neighbour / Friend Name
                </label>
                <input
                  required
                  value={draftRecipient}
                  onChange={(e) => setDraftRecipient(e.target.value)}
                  placeholder="e.g., Rohan Kapoor"
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Recognition Category
                </label>
                <select
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                >
                  <option>Clean-up Leadership</option>
                  <option>Segregation Mentor</option>
                  <option>Tree Stewardship</option>
                  <option>Zero-Waste Inspiration</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14532D]">
                  Appreciation Note
                </label>
                <textarea
                  required
                  rows={3}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Share how they made a difference..."
                  className="mt-1 w-full rounded-xl border border-emerald-900/20 px-3 py-2 text-xs text-slate-900 focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowShoutoutModal(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                Post Shoutout
              </button>
            </div>
          </form>
        </div>
      )}
    </EcoPageShell>
  );
}

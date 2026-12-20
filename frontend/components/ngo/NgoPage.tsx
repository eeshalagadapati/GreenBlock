"use client";

import { useState } from "react";
import {
  BadgeCheckIcon,
  CalendarIcon,
  CheckIcon,
  CloseIcon,
  HeartHandshakeIcon,
  MapPinIcon,
  SearchIcon,
  UsersIcon,
} from "@frontend/components/ecoera/EcoIcons";
import { EcoPageShell } from "@frontend/components/ecoera/EcoPageShell";
import { INITIAL_NGO_PARTNERS } from "@frontend/lib/ecoera/sample-data";
import type { NgoCause, NgoPartnerItem } from "@shared/types/ecoera";

const CAUSE_LABELS: Record<NgoCause, string> = {
  all: "All Causes",
  waste: "Waste & Recycling",
  forestry: "Urban Forestry",
  lakes: "Lake Restoration",
  ewaste: "E-Waste",
  education: "Education",
};

export function NgoPage() {
  const [ngos, setNgos] = useState<NgoPartnerItem[]>(INITIAL_NGO_PARTNERS);
  const [causeFilter, setCauseFilter] = useState<NgoCause>("all");
  const [query, setQuery] = useState("");
  const [selectedNgo, setSelectedNgo] = useState<NgoPartnerItem | null>(null);
  const [pledgedIds, setPledgedIds] = useState<Record<string, boolean>>({});

  const toggleFollow = (ngoId: string) => {
    setNgos((prev) =>
      prev.map((item) => {
        if (item.id !== ngoId) return item;
        const nextFollow = !item.isFollowing;
        const updated: NgoPartnerItem = {
          ...item,
          isFollowing: nextFollow,
          followersCount: Math.max(
            0,
            item.followersCount + (nextFollow ? 1 : -1),
          ),
        };
        if (selectedNgo?.id === ngoId) {
          setSelectedNgo(updated);
        }
        return updated;
      }),
    );
  };

  const toggleVolunteer = (ngoId: string) => {
    setNgos((prev) =>
      prev.map((item) => {
        if (item.id !== ngoId) return item;
        const updated: NgoPartnerItem = {
          ...item,
          volunteered: !item.volunteered,
        };
        if (selectedNgo?.id === ngoId) {
          setSelectedNgo(updated);
        }
        return updated;
      }),
    );
  };

  const normalized = query.trim().toLowerCase();
  const filteredNgos = ngos.filter((item) => {
    if (causeFilter !== "all" && item.cause !== causeFilter) return false;
    if (!normalized) return true;
    return (
      item.name.toLowerCase().includes(normalized) ||
      item.causeLabel.toLowerCase().includes(normalized) ||
      item.tagline.toLowerCase().includes(normalized)
    );
  });

  const followingCount = ngos.filter((n) => n.isFollowing).length;

  return (
    <EcoPageShell
      activeRoute="/ngo"
      badgeText="Verified Impact Network"
      title="NGO Partners"
      subtitle="Collaborate with trusted local environmental organizations on waste circularity, urban forests, and lake care."
      headerIcon={<HeartHandshakeIcon className="h-6 w-6 sm:h-7 sm:w-7" />}
      headerAside={
        <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-white backdrop-blur-md">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
            Connected Partners
          </span>
          <span className="text-lg font-extrabold">
            {followingCount} Following
          </span>
        </div>
      }
    >
      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white/90 p-3.5 shadow-sm backdrop-blur-md lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(CAUSE_LABELS) as NgoCause[]).map((cause) => {
            const active = causeFilter === cause;
            return (
              <button
                key={cause}
                type="button"
                aria-pressed={active}
                onClick={() => setCauseFilter(cause)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#14532D] text-white"
                    : "bg-emerald-50 text-[#14532D] hover:bg-emerald-100"
                }`}
              >
                {CAUSE_LABELS[cause]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search NGO or cause..."
            aria-label="Search NGO partners"
            className="w-full rounded-full border border-emerald-900/15 bg-white py-1.5 pl-8 pr-4 text-xs font-medium text-[#14532D] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
          />
        </div>
      </div>

      {/* NGO cards */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {filteredNgos.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-emerald-900/10 bg-white/85 p-10 text-center shadow-sm">
            <p className="text-sm font-bold text-[#14532D]">
              No NGO partners matched your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setCauseFilter("all");
                setQuery("");
              }}
              className="mt-3 rounded-full bg-[#14532D] px-4 py-2 text-xs font-bold text-white"
            >
              Show all partners
            </button>
          </div>
        ) : (
          filteredNgos.map((ngo) => (
            <article
              key={ngo.id}
              className="flex flex-col justify-between rounded-3xl border border-emerald-900/10 bg-white/90 p-5 shadow-md shadow-emerald-950/[0.04] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#10B981]/45 hover:shadow-lg"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                    <BadgeCheckIcon className="h-3.5 w-3.5 text-[#10B981]" />
                    Verified · {ngo.causeLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Partner since {ngo.verifiedSince}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-extrabold text-[#14532D]">
                  {ngo.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#10B981]">
                  {ngo.tagline}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {ngo.description}
                </p>

                <div className="mt-4 space-y-1.5 rounded-2xl bg-[#F0FDF4] p-3 text-xs text-[#14532D]">
                  <div className="flex items-center gap-2 font-bold">
                    <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    <span>{ngo.impactStat}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    <span>Next drive: {ngo.nextVolunteerDate}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/10 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFollow(ngo.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                      ngo.isFollowing
                        ? "border border-[#10B981] bg-emerald-50 text-[#14532D]"
                        : "border border-emerald-900/15 bg-white text-[#14532D] hover:bg-emerald-50"
                    }`}
                  >
                    <UsersIcon className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>
                      {ngo.isFollowing ? "Following" : "Follow"} (
                      {ngo.followersCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedNgo(ngo)}
                    className="rounded-full px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Details
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleVolunteer(ngo.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    ngo.volunteered
                      ? "bg-emerald-100 text-[#14532D]"
                      : "bg-gradient-to-r from-[#14532D] to-[#10B981] text-white shadow-sm hover:brightness-105"
                  }`}
                >
                  {ngo.volunteered ? (
                    <>
                      <CheckIcon className="h-3.5 w-3.5 text-[#10B981]" />
                      <span>Volunteering</span>
                    </>
                  ) : (
                    <span>Volunteer</span>
                  )}
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* NGO Detail Modal */}
      {selectedNgo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ngo-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close NGO details"
            onClick={() => setSelectedNgo(null)}
            className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                  <BadgeCheckIcon className="h-3.5 w-3.5 text-[#10B981]" />
                  {selectedNgo.causeLabel} · {selectedNgo.city}
                </span>
                <h3
                  id="ngo-modal-title"
                  className="mt-2 text-xl font-extrabold text-[#14532D]"
                >
                  {selectedNgo.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNgo(null)}
                aria-label="Close"
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {selectedNgo.description}
            </p>

            <div className="mt-4 rounded-2xl bg-[#F0FDF4] p-4 text-xs text-[#14532D]">
              <p className="font-bold">Active Initiative</p>
              <p className="mt-1 font-semibold">{selectedNgo.activeDrive}</p>
              <p className="mt-1 text-slate-600">
                Schedule: {selectedNgo.nextVolunteerDate}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  setPledgedIds((prev) => ({
                    ...prev,
                    [selectedNgo.id]: !prev[selectedNgo.id],
                  }))
                }
                className={`rounded-full px-4 py-2 text-xs font-bold ${
                  pledgedIds[selectedNgo.id]
                    ? "border border-[#10B981] bg-emerald-50 text-[#14532D]"
                    : "border border-emerald-900/15 bg-white text-[#14532D] hover:bg-emerald-50"
                }`}
              >
                {pledgedIds[selectedNgo.id]
                  ? "Pledged 200 pts ✓"
                  : "Pledge 200 Reward pts"}
              </button>
              <button
                type="button"
                onClick={() => toggleVolunteer(selectedNgo.id)}
                className="rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                {selectedNgo.volunteered
                  ? "Cancel Volunteer Slot"
                  : "Confirm Volunteer Slot"}
              </button>
            </div>
          </div>
        </div>
      )}
    </EcoPageShell>
  );
}

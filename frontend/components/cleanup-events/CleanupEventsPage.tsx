"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  AwardIcon,
  CalendarIcon,
  CheckIcon,
  CloseIcon,
  GiftIcon,
  HeartHandshakeIcon,
  PlusIcon,
  TargetIcon,
  TrophyIcon,
} from "@frontend/components/ecoera/EcoIcons";
import { LeafMarkIcon } from "@frontend/components/icons";
import {
  CURRENT_CLEANUP_USER,
  INITIAL_CLEANUP_EVENTS,
  INITIAL_CLEANUP_XP_LOGS,
  XP_REWARDS,
} from "@frontend/lib/cleanup-events/sample-data";
import type {
  CleanupCategory,
  CleanupEvent,
  CleanupXpLogItem,
  CreateEventInput,
  DateFilterOption,
} from "@shared/types/cleanup-events";
import { CalendarHeartIcon, SparklesIcon, StarBoltIcon } from "./CleanupIcons";
import { CommunityImpactSection } from "./CommunityImpactSection";
import { CreateEventModal } from "./CreateEventModal";
import { DiscoverEventsSection } from "./DiscoverEventsSection";
import { EventDetailsModal } from "./EventDetailsModal";
import { MyEventsSection } from "./MyEventsSection";
import { ParticipantsVerifyModal } from "./ParticipantsVerifyModal";
import { SummaryStatsRow } from "./SummaryStatsRow";

const ROUTE_PILLS = [
  { href: "/leaderboard", label: "Leaderboard", Icon: TrophyIcon },
  { href: "/cleanup-events", label: "Cleanup Events", Icon: CalendarIcon },
  { href: "/rewards", label: "Rewards", Icon: GiftIcon },
  { href: "/challenges", label: "Challenges", Icon: TargetIcon },
  { href: "/ngo", label: "NGOs", Icon: HeartHandshakeIcon },
  { href: "/recognition", label: "Recognition", Icon: AwardIcon },
] as const;

export function CleanupEventsPage() {
  const [events, setEvents] = useState<CleanupEvent[]>(INITIAL_CLEANUP_EVENTS);
  const [xpLogs, setXpLogs] = useState<CleanupXpLogItem[]>(
    INITIAL_CLEANUP_XP_LOGS,
  );
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Discover filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | CleanupCategory
  >("all");
  const [dateFilter, setDateFilter] = useState<DateFilterOption>("all");
  const [locationFilter, setLocationFilter] = useState("all");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CleanupEvent | null>(null);
  const [detailsEventId, setDetailsEventId] = useState<string | null>(null);
  const [verifyEventId, setVerifyEventId] = useState<string | null>(null);

  const addXpEntriesOnce = (
    candidates: Omit<CleanupXpLogItem, "id" | "awardedAt">[],
  ): CleanupXpLogItem[] => {
    const existingKeys = new Set(xpLogs.map((entry) => entry.rewardKey));
    const uniqueToAdd: CleanupXpLogItem[] = [];

    for (const item of candidates) {
      if (existingKeys.has(item.rewardKey)) continue;
      existingKeys.add(item.rewardKey);
      uniqueToAdd.push({
        ...item,
        id: `xp-${item.rewardKey}`,
        awardedAt: "Just now",
      });
    }

    if (uniqueToAdd.length > 0) {
      setXpLogs((prev) => {
        const prevKeys = new Set(prev.map((entry) => entry.rewardKey));
        const filtered = uniqueToAdd.filter(
          (entry) => !prevKeys.has(entry.rewardKey),
        );
        return filtered.length > 0 ? [...filtered, ...prev] : prev;
      });
    }

    return uniqueToAdd;
  };

  // Derived active modals
  const detailsEvent = useMemo(
    () => events.find((e) => e.id === detailsEventId) ?? null,
    [events, detailsEventId],
  );
  const verifyEvent = useMemo(
    () => events.find((e) => e.id === verifyEventId) ?? null,
    [events, verifyEventId],
  );

  // Derived unique neighbourhoods for location filter
  const uniqueLocations = useMemo(
    () =>
      Array.from(new Set(events.map((e) => e.neighbourhood))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [events],
  );

  // Filtered Discover Events
  const filteredDiscoverEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (categoryFilter !== "all" && evt.category !== categoryFilter) {
        return false;
      }
      if (locationFilter !== "all" && evt.neighbourhood !== locationFilter) {
        return false;
      }
      if (dateFilter === "this-week") {
        // Dec 20–27, 2026
        if (evt.date < "2026-12-20" || evt.date > "2026-12-27") return false;
      } else if (dateFilter === "this-month") {
        if (!evt.date.startsWith("2026-12")) return false;
      } else if (dateFilter === "completed") {
        if (evt.status !== "Completed") return false;
      }

      if (!q) return true;
      return (
        evt.name.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.organizerName.toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q)
      );
    });
  }, [events, categoryFilter, locationFilter, dateFilter, searchQuery]);

  // My Events lists
  const joinedEvents = useMemo(
    () =>
      events.filter((e) =>
        e.participants.some((p) => p.userId === CURRENT_CLEANUP_USER.userId),
      ),
    [events],
  );
  const createdEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          e.organizerId === CURRENT_CLEANUP_USER.userId ||
          e.isCreatedByCurrentUser,
      ),
    [events],
  );

  // Summary metrics
  const totalCleanupXp = useMemo(
    () => xpLogs.reduce((sum, entry) => sum + entry.xpAmount, 0),
    [xpLogs],
  );
  const userWasteCollectedKg = useMemo(() => {
    const logged = events.reduce((sum, evt) => {
      const me = evt.participants.find(
        (p) => p.userId === CURRENT_CLEANUP_USER.userId,
      );
      if (me && evt.completionVerified) {
        return sum + me.wasteCollectedKg;
      }
      if (evt.isCreatedByCurrentUser && evt.completionVerified) {
        return sum + Math.round(evt.totalWasteCollectedKg * 0.25);
      }
      return sum;
    }, 0);
    return 18 + logged;
  }, [events]);

  // Handlers
  const handleJoinEvent = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    if (!target) return;

    if (
      target.participants.some((p) => p.userId === CURRENT_CLEANUP_USER.userId)
    ) {
      setFeedbackBanner(
        `You are already registered for "${target.name}". Duplicate registrations are prevented.`,
      );
      return;
    }

    if (target.participants.length >= target.maxParticipants) {
      setFeedbackBanner(`"${target.name}" is already at maximum capacity.`);
      return;
    }

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          participants: [
            ...evt.participants,
            {
              userId: CURRENT_CLEANUP_USER.userId,
              name: CURRENT_CLEANUP_USER.name,
              initials: CURRENT_CLEANUP_USER.initials,
              neighbourhood: CURRENT_CLEANUP_USER.neighbourhood,
              registrationStatus: "Registered",
              attendanceVerified: false,
              beforeAfterSubmitted: false,
              wasteCollectedKg: 0,
            },
          ],
        };
      }),
    );

    const alreadyRewarded = xpLogs.some(
      (entry) => entry.rewardKey === `join:${eventId}`,
    );
    if (!alreadyRewarded) {
      addXpEntriesOnce([
        {
          rewardKey: `join:${eventId}`,
          eventId,
          eventName: target.name,
          reason: "Joined cleanup event",
          xpAmount: XP_REWARDS.JOIN_REGISTRATION,
        },
      ]);
      setFeedbackBanner(
        `Registered for "${target.name}"! +${XP_REWARDS.JOIN_REGISTRATION} XP registration bonus added. Completion XP unlocks after verified attendance.`,
      );
    } else {
      setFeedbackBanner(
        `Registered for "${target.name}"! (Registration XP was already claimed for this event.)`,
      );
    }
  };

  const handleLeaveEvent = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    if (!target || target.status === "Completed") return;

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          participants: evt.participants.filter(
            (p) => p.userId !== CURRENT_CLEANUP_USER.userId,
          ),
        };
      }),
    );
    setFeedbackBanner(`You left "${target.name}".`);
  };

  const handleCreateOrUpdateEvent = (
    input: CreateEventInput,
    editingEventId?: string,
  ) => {
    if (editingEventId) {
      setEvents((prev) =>
        prev.map((evt) =>
          evt.id === editingEventId
            ? {
                ...evt,
                name: input.name,
                description: input.description,
                category: input.category,
                location: input.location,
                neighbourhood:
                  input.location.split(",").pop()?.trim() || evt.neighbourhood,
                date: input.date,
                startTime: input.startTime,
                duration: input.duration,
                maxParticipants: input.maxParticipants,
                posterImageUrl: input.posterImageUrl ?? evt.posterImageUrl,
                organizerContact: input.organizerContact,
              }
            : evt,
        ),
      );
      setEditingEvent(null);
      setIsCreateModalOpen(false);
      setFeedbackBanner(`Updated "${input.name}" successfully.`);
      return;
    }

    const newId = `ce-custom-${Date.now()}`;
    const derivedArea =
      input.location.split(",").pop()?.trim() ||
      CURRENT_CLEANUP_USER.neighbourhood;

    const newEvent: CleanupEvent = {
      id: newId,
      name: input.name,
      description: input.description,
      category: input.category,
      location: input.location,
      neighbourhood: derivedArea,
      date: input.date,
      startTime: input.startTime,
      duration: input.duration,
      maxParticipants: input.maxParticipants,
      organizerId: CURRENT_CLEANUP_USER.userId,
      organizerName: CURRENT_CLEANUP_USER.name,
      organizerContact: input.organizerContact,
      status: "Pending Approval",
      xpReward: XP_REWARDS.VERIFIED_COMPLETION,
      posterImageUrl: input.posterImageUrl,
      instructions: [
        "Arrive 10 minutes early for QR attendance verification.",
        "Bring reusable gloves and a refillable water bottle.",
        "Upload before & after cleanup photos to unlock completion XP.",
      ],
      checkInCode: `GB-NEW-${String(Date.now()).slice(-4)}`,
      totalWasteCollectedKg: 0,
      isCreatedByCurrentUser: true,
      completionVerified: false,
      participants: [],
    };

    setEvents((prev) => [newEvent, ...prev]);
    setIsCreateModalOpen(false);
    setFeedbackBanner(
      `Created "${input.name}"! Added to My Created Events and Discover Events (Pending Approval).`,
    );
  };

  const handlePublishEvent = (eventId: string) => {
    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId ? { ...evt, status: "Published" } : evt,
      ),
    );
    setFeedbackBanner(
      "Event approved & published! Neighbours can now join and check in.",
    );
  };

  const handleCancelEvent = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId ? { ...evt, status: "Cancelled" } : evt,
      ),
    );
    setFeedbackBanner(`Cancelled "${target.name}".`);
  };

  const handleShareEvent = (event: CleanupEvent) => {
    const shareText = `Join "${event.name}" on ${event.date} at ${event.location} (Code: ${event.checkInCode})`;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setFeedbackBanner(`Share invite copied for "${event.name}"!`);
  };

  const handleQrCheckIn = (eventId: string) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          participants: evt.participants.map((p) =>
            p.userId === CURRENT_CLEANUP_USER.userId
              ? {
                  ...p,
                  registrationStatus: "Checked In",
                  attendanceVerified: true,
                }
              : p,
          ),
        };
      }),
    );
    setFeedbackBanner(
      "QR attendance check-in verified! Submit your before & after cleanup photos next.",
    );
  };

  const handleSubmitProofPhotos = (
    eventId: string,
    beforeLabel: string,
    afterLabel: string,
  ) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          participants: evt.participants.map((p) =>
            p.userId === CURRENT_CLEANUP_USER.userId
              ? {
                  ...p,
                  beforeAfterSubmitted: true,
                  beforePhotoLabel: beforeLabel,
                  afterPhotoLabel: afterLabel,
                }
              : p,
          ),
        };
      }),
    );
    setFeedbackBanner(
      "Before & after cleanup photos submitted for organizer verification!",
    );
  };

  const handleToggleParticipantVerification = (
    eventId: string,
    userId: string,
  ) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          participants: evt.participants.map((p) => {
            if (p.userId !== userId) return p;
            const nextVerified = !p.attendanceVerified;
            return {
              ...p,
              attendanceVerified: nextVerified,
              registrationStatus: nextVerified ? "Checked In" : "Registered",
            };
          }),
        };
      }),
    );
  };

  const handleCompleteEvent = (eventId: string, wasteCollectedKg: number) => {
    const target = events.find((e) => e.id === eventId);
    if (!target || target.status === "Completed") return;

    const verifiedParticipants = target.participants.filter(
      (p) => p.attendanceVerified,
    );
    const isOrganizer =
      target.organizerId === CURRENT_CLEANUP_USER.userId ||
      target.isCreatedByCurrentUser;
    const currentUserVerified = verifiedParticipants.some(
      (p) => p.userId === CURRENT_CLEANUP_USER.userId,
    );

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          status: "Completed",
          completionVerified: true,
          totalWasteCollectedKg: wasteCollectedKg,
          participants: evt.participants.map((p) =>
            p.attendanceVerified
              ? { ...p, registrationStatus: "Verified" }
              : p,
          ),
        };
      }),
    );

    const rewardCandidates: Omit<CleanupXpLogItem, "id" | "awardedAt">[] = [];

    if (isOrganizer) {
      rewardCandidates.push({
        rewardKey: `organize:${eventId}`,
        eventId,
        eventName: target.name,
        reason: "Organized a verified completed cleanup event",
        xpAmount: XP_REWARDS.ORGANIZE_COMPLETED,
      });

      if (verifiedParticipants.length >= 3) {
        rewardCandidates.push({
          rewardKey: `bring3:${eventId}`,
          eventId,
          eventName: target.name,
          reason: `Verified ${verifiedParticipants.length} active participants`,
          xpAmount: XP_REWARDS.BRING_THREE_PARTICIPANTS_BONUS,
        });
      }
    }

    if (currentUserVerified) {
      rewardCandidates.push({
        rewardKey: `complete:${eventId}`,
        eventId,
        eventName: target.name,
        reason: "Completed verified cleanup event",
        xpAmount: XP_REWARDS.VERIFIED_COMPLETION,
      });
    }

    if ((isOrganizer || currentUserVerified) && wasteCollectedKg >= 5) {
      rewardCandidates.push({
        rewardKey: `waste5kg:${eventId}`,
        eventId,
        eventName: target.name,
        reason: `Verified ${wasteCollectedKg} kg waste collected (5+ kg bonus)`,
        xpAmount: XP_REWARDS.WASTE_5KG_BONUS,
      });
    }

    const awardedEntries = addXpEntriesOnce(rewardCandidates);

    setVerifyEventId(null);
    setFeedbackBanner(
      awardedEntries.length > 0
        ? `Marked "${target.name}" completed (${wasteCollectedKg} kg)! Awarded: ${awardedEntries.map((r) => `+${r.xpAmount} XP ${r.reason.toLowerCase()}`).join(", ")}.`
        : `Marked "${target.name}" completed with ${wasteCollectedKg} kg verified waste!`,
    );
  };

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-[#F8F4FC] text-[#302744]">
      {/* Soft Lavender + Purple + Pink Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(164deg, #49366E 0%, #6B4E9B 42%, #B8A1E3 72%, #FCE7F3 90%, #F8F4FC 100%)",
          }}
        />
        <div className="eco-animate-orb absolute -left-20 top-10 h-72 w-72 rounded-full bg-[#F5A9C8]/35 blur-[90px]" />
        <div
          className="eco-animate-orb absolute -right-16 top-16 h-80 w-80 rounded-full bg-[#FFD166]/25 blur-[100px]"
          style={{ animationDelay: "3s" }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-4 pb-16 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        {/* Top Bar & Route Pills (no duplicate nav item) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition-all hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166]"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              <span>GreenBlock</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5A9C8] to-[#FFD166] text-[#49366E] shadow-md">
                <LeafMarkIcon className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-extrabold tracking-tight text-white">
                  GreenBlock
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFD166]">
                  Community Action
                </span>
              </div>
            </div>
          </div>

          <nav
            aria-label="GreenBlock section navigation"
            className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:pb-0"
          >
            {ROUTE_PILLS.map(({ href, label, Icon }) => {
              const isActive = href === "/cleanup-events";
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] ${
                    isActive
                      ? "bg-[#FFD166] text-[#302744] shadow-sm"
                      : "border border-white/25 bg-white/15 text-white/95 backdrop-blur-md hover:bg-white/25"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Hero Heading + + Create Event Button */}
        <header className="mt-7 flex flex-col justify-between gap-4 sm:mt-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FFD166] backdrop-blur-md">
              <SparklesIcon className="h-3.5 w-3.5" />
              Teamwork · Cleaner Streets · Rewards
            </span>

            <div className="mt-3 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-gradient-to-br from-[#F5A9C8] to-[#B8A1E3] text-[#49366E] shadow-lg sm:h-14 sm:w-14">
                <CalendarHeartIcon className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white drop-shadow-xs sm:text-4xl">
                  Cleanup Events
                </h1>
                <p className="mt-1 max-w-2xl text-sm font-semibold text-white/90 sm:text-base">
                  Small actions, cleaner neighbourhoods. Join hands and make a
                  difference!
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setIsCreateModalOpen(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F5A9C8] via-[#FFD166] to-[#F5A9C8] px-6 py-3 text-sm font-black text-[#302744] shadow-[0_14px_30px_-10px_rgba(245,169,200,0.75)] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Create Event</span>
          </button>
        </header>

        {/* Feedback Toast Banner */}
        {feedbackBanner && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#F5A9C8] bg-white px-4 py-3 text-xs font-bold text-[#49366E] shadow-md sm:text-sm"
          >
            <div className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 shrink-0 text-[#49366E]" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Dismiss message"
              className="rounded-full p-1 text-[#49366E]/60 hover:bg-[#F8F4FC]"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Four Summary Cards */}
        <SummaryStatsRow
          eventsJoined={joinedEvents.length}
          eventsOrganized={createdEvents.length}
          totalWasteCollectedKg={userWasteCollectedKg}
          xpEarned={totalCleanupXp}
        />

        {/* Discover Events */}
        <DiscoverEventsSection
          events={filteredDiscoverEvents}
          currentUserId={CURRENT_CLEANUP_USER.userId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
          locationFilter={locationFilter}
          onLocationChange={setLocationFilter}
          locations={uniqueLocations}
          onResetFilters={() => {
            setSearchQuery("");
            setCategoryFilter("all");
            setDateFilter("all");
            setLocationFilter("all");
          }}
          onViewDetails={(evt) => setDetailsEventId(evt.id)}
          onJoinEvent={handleJoinEvent}
        />

        {/* My Events (Events I've Joined & Events I've Created) */}
        <MyEventsSection
          joinedEvents={joinedEvents}
          createdEvents={createdEvents}
          currentUserId={CURRENT_CLEANUP_USER.userId}
          onViewEvent={(evt) => setDetailsEventId(evt.id)}
          onLeaveEvent={handleLeaveEvent}
          onEditEvent={(evt) => {
            setEditingEvent(evt);
            setIsCreateModalOpen(true);
          }}
          onCancelEvent={handleCancelEvent}
          onViewParticipants={(evt) => setVerifyEventId(evt.id)}
          onShareEvent={handleShareEvent}
          onCompleteEventDirect={(evt) => setVerifyEventId(evt.id)}
          onPublishEvent={handlePublishEvent}
        />

        {/* Verified Cleanup XP Log Strip (connected to GreenBlock XP ledger rules) */}
        <section
          aria-label="Verified cleanup XP history"
          className="mt-8 rounded-3xl border border-[#FFD166]/65 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD166]/45 text-[#49366E]">
                <StarBoltIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-[#302744]">
                  Cleanup Gamification &amp; Verified XP Ledger
                </h2>
                <p className="text-[11px] font-medium text-[#49366E]/75">
                  Syncs with GreenBlock XP, Badges &amp; Leaderboard (no
                  duplicate payouts per event)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/recognition"
                className="rounded-full bg-[#F8F4FC] px-3 py-1.5 text-[11px] font-bold text-[#49366E] hover:bg-[#B8A1E3]/25"
              >
                View Badges →
              </Link>
              <Link
                href="/leaderboard"
                className="rounded-full bg-[#49366E] px-3 py-1.5 text-[11px] font-bold text-[#FFD166] hover:brightness-110"
              >
                Leaderboard →
              </Link>
            </div>
          </div>

          <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {xpLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="rounded-2xl border border-[#B8A1E3]/35 bg-[#F8F4FC]/70 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#FFD166] px-2 py-0.5 text-[10px] font-black text-[#302744]">
                    +{log.xpAmount} XP
                  </span>
                  <span className="text-[10px] font-semibold text-[#49366E]/65">
                    {log.awardedAt}
                  </span>
                </div>
                <p className="mt-1.5 font-bold text-[#302744]">{log.reason}</p>
                <p className="mt-0.5 truncate text-[11px] text-[#49366E]/75">
                  {log.eventName}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Impact and Community Progress */}
        <CommunityImpactSection events={events} />
      </div>

      {/* Create / Edit Event Modal */}
      <CreateEventModal
        key={editingEvent?.id ?? (isCreateModalOpen ? "create" : "closed")}
        isOpen={isCreateModalOpen}
        editingEvent={editingEvent}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={handleCreateOrUpdateEvent}
      />

      {/* Event Details & Participant Verification Modal */}
      <EventDetailsModal
        event={detailsEvent}
        currentUserId={CURRENT_CLEANUP_USER.userId}
        onClose={() => setDetailsEventId(null)}
        onJoinEvent={handleJoinEvent}
        onQrCheckIn={handleQrCheckIn}
        onSubmitProofPhotos={handleSubmitProofPhotos}
      />

      {/* Organizer Participant & Completion Verification Modal */}
      <ParticipantsVerifyModal
        key={verifyEvent?.id ?? "none"}
        event={verifyEvent}
        onClose={() => setVerifyEventId(null)}
        onToggleParticipantVerification={handleToggleParticipantVerification}
        onCompleteEvent={handleCompleteEvent}
      />
    </div>
  );
}

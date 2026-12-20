import type { Report } from "@shared/types/report";

/** Returns an ISO timestamp representing `h` hours before the reference time. */
export function hoursAgo(h: number, nowMs: number = Date.now()): string {
  return new Date(nowMs - h * 3600 * 1000).toISOString();
}

/** Static metadata for placeholder/detail lookup without calling Date.now() during prerender. */
export const REPORT_SEED_META: Readonly<
  Record<string, { title: string; areaName: string; category: Report["category"] }>
> = {
  r1: {
    title: "Overflowing bin near Gate 2 for 3 days",
    areaName: "Bachupally",
    category: "overflowing_bin",
  },
  r2: {
    title: "Construction debris dumped on service road",
    areaName: "Miyapur",
    category: "illegal_dump",
  },
  r3: {
    title: "Garbage truck skipped our lane this week",
    areaName: "KPHB Colony",
    category: "missed_collection",
  },
  r4: {
    title: "Park litter hotspot cleaned up, thanks team!",
    areaName: "Lake View Park",
    category: "litter_hotspot",
  },
};

/**
 * Generates fresh seed reports around Hyderabad covering every status and vote state.
 * Called lazily inside MockReportsApi so timestamps stay relative to session start.
 */
export function createSeedReports(nowMs: number = Date.now()): Report[] {
  return [
    {
      id: "r1",
      title: "Overflowing bin near Gate 2 for 3 days",
      description:
        "Community bin opposite the bus stop overflowing onto the footpath, strays scattering waste, needs urgent pickup.",
      category: "overflowing_bin",
      photoUrl: "https://picsum.photos/seed/bin1/800/450",
      location: {
        lat: 17.5449,
        lng: 78.3845,
        areaName: "Bachupally",
      },
      distanceKm: 0.4,
      author: {
        id: "u1",
        name: "Anusha R",
        avatarUrl: "https://i.pravatar.cc/80?img=47",
        level: 7,
      },
      createdAt: hoursAgo(2, nowMs),
      status: "reported",
      upvotes: 48,
      downvotes: 2,
      commentCount: 9,
      userVote: 0,
    },
    {
      id: "r2",
      title: "Construction debris dumped on service road",
      description:
        "Bricks and cement bags dumped at night, blocking half the lane and raising dust.",
      category: "illegal_dump",
      photoUrl: "https://picsum.photos/seed/dump2/800/450",
      location: {
        lat: 17.4968,
        lng: 78.3566,
        areaName: "Miyapur",
      },
      distanceKm: 1.2,
      author: {
        id: "u2",
        name: "Rahul K",
        avatarUrl: "https://i.pravatar.cc/80?img=12",
        level: 4,
      },
      createdAt: hoursAgo(9, nowMs),
      status: "acknowledged",
      assignedTo: "Ward 12 Sanitation Officer",
      upvotes: 132,
      downvotes: 5,
      commentCount: 21,
      userVote: 1,
    },
    {
      id: "r3",
      title: "Garbage truck skipped our lane this week",
      description:
        "No collection in Lane 5 since Monday, bins now full.",
      category: "missed_collection",
      photoUrl: "https://picsum.photos/seed/truck3/800/450",
      location: {
        lat: 17.4933,
        lng: 78.3996,
        areaName: "KPHB Colony",
      },
      distanceKm: 2.1,
      author: {
        id: "u3",
        name: "Priya S",
        avatarUrl: "https://i.pravatar.cc/80?img=32",
        level: 11,
      },
      createdAt: hoursAgo(26, nowMs),
      status: "in_progress",
      assignedTo: "Waste Collection Contractor",
      upvotes: 76,
      downvotes: 1,
      commentCount: 14,
      userVote: 0,
    },
    {
      id: "r4",
      title: "Park litter hotspot cleaned up, thanks team!",
      description:
        "Lake park corner cleared after weekend drive, asks neighbours to confirm the fix.",
      category: "litter_hotspot",
      photoUrl: "https://picsum.photos/seed/park4/800/450",
      location: {
        lat: 17.5162,
        lng: 78.3976,
        areaName: "Lake View Park",
      },
      distanceKm: 3.0,
      author: {
        id: "u4",
        name: "Imran A",
        avatarUrl: "https://i.pravatar.cc/80?img=15",
        level: 15,
      },
      createdAt: hoursAgo(70, nowMs),
      status: "resolved",
      upvotes: 214,
      downvotes: 3,
      commentCount: 33,
      userVote: -1,
    },
  ];
}

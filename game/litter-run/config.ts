import type { BuildingSpec, LitterKind, TreeSpec, Vec2 } from "@/types/litter-run";

export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 3000;

export const ROUND_DURATION_SEC = 90;
export const TOTAL_LITTER_COUNT = 80;
export const INITIAL_BAG_CAPACITY = 10;
export const COINS_PER_ITEM = 5;
export const DEPOSIT_INTERVAL_SEC = 0.14;
export const DROP_OFF_ARROW_THRESHOLD = 0.7;

// TODO: Move speed, bag capacity, and broom radius into an upgrades config once the upgrades shop lands.
export const PLAYER_SPEED_PX_PER_SEC = 275;
export const PLAYER_RADIUS_PX = 18;
export const BROOM_REACH_PX = 34;
export const BROOM_HIT_RADIUS_PX = 24;

export const CAMERA_LERP_SPEED = 7.5;

export const ROAD_MAIN_Y = 1220;
export const ROAD_MAIN_HEIGHT = 560;
export const SIDEWALK_WIDTH = 130;

export const ROAD_CROSS_X = 1220;
export const ROAD_CROSS_WIDTH = 560;

export const DROP_OFF_CENTER: Vec2 = { x: 1500, y: 1155 };
export const DROP_OFF_SIZE = { width: 152, height: 84 };
export const DROP_OFF_INTERACT_RADIUS = 96;

export const LITTER_KINDS: readonly LitterKind[] = [
  "wrapper",
  "bottle",
  "can",
  "banana",
  "paper",
];

export const HIGH_SCORE_STORAGE_KEY = "greenblock_litter_run_high_score";

export const PALETTE = {
  grass: "#87cf6e",
  grassStripe: "#7ac460",
  sidewalk: "#e5e3d8",
  sidewalkTile: "#d8d5c6",
  curb: "#c9c5b4",
  road: "#4b5563",
  roadEdge: "#3f4854",
  laneYellow: "#fde047",
  crosswalk: "#f8fafc",
  shadow: "rgba(15, 23, 42, 0.22)",
  dropoffGreen: "#16a34a",
  dropoffDark: "#14532d",
  dropoffLime: "#d2ef63",
} as const;

/** Static decorative buildings arranged outside roads & sidewalks. */
export const BUILDINGS: readonly BuildingSpec[] = [
  // Top-left quadrant
  { x: 180, y: 180, width: 320, height: 220, roofColor: "#fb7185", trimColor: "#be123c", accentColor: "#fda4af" },
  { x: 600, y: 210, width: 280, height: 190, roofColor: "#60a5fa", trimColor: "#1d4ed8", accentColor: "#bfdbfe" },
  { x: 220, y: 540, width: 260, height: 240, roofColor: "#fbbf24", trimColor: "#b45309", accentColor: "#fef08a" },
  { x: 610, y: 600, width: 310, height: 210, roofColor: "#34d399", trimColor: "#047857", accentColor: "#a7f3d0" },

  // Top-right quadrant
  { x: 2040, y: 200, width: 300, height: 220, roofColor: "#a78bfa", trimColor: "#6d28d9", accentColor: "#ddd6fe" },
  { x: 2460, y: 230, width: 290, height: 210, roofColor: "#fb923c", trimColor: "#c2410c", accentColor: "#fed7aa" },
  { x: 2100, y: 590, width: 330, height: 210, roofColor: "#38bdf8", trimColor: "#0369a1", accentColor: "#bae6fd" },
  { x: 2530, y: 610, width: 260, height: 220, roofColor: "#f472b6", trimColor: "#be185d", accentColor: "#fbcfe8" },

  // Bottom-left quadrant
  { x: 190, y: 2080, width: 310, height: 240, roofColor: "#38bdf8", trimColor: "#0369a1", accentColor: "#bae6fd" },
  { x: 620, y: 2120, width: 290, height: 210, roofColor: "#fb923c", trimColor: "#c2410c", accentColor: "#fed7aa" },
  { x: 220, y: 2480, width: 340, height: 230, roofColor: "#a78bfa", trimColor: "#6d28d9", accentColor: "#ddd6fe" },
  { x: 690, y: 2500, width: 260, height: 210, roofColor: "#fb7185", trimColor: "#be123c", accentColor: "#fda4af" },

  // Bottom-right quadrant
  { x: 2060, y: 2090, width: 320, height: 220, roofColor: "#fbbf24", trimColor: "#b45309", accentColor: "#fef08a" },
  { x: 2500, y: 2110, width: 280, height: 230, roofColor: "#34d399", trimColor: "#047857", accentColor: "#a7f3d0" },
  { x: 2090, y: 2490, width: 290, height: 220, roofColor: "#60a5fa", trimColor: "#1d4ed8", accentColor: "#bfdbfe" },
  { x: 2500, y: 2500, width: 310, height: 210, roofColor: "#f472b6", trimColor: "#be185d", accentColor: "#fbcfe8" },
];

export const TREES: readonly TreeSpec[] = [
  // Along upper/lower grass edges
  { x: 130, y: 1000, radius: 36, hue: "#22c55e", highlight: "#86efac" },
  { x: 360, y: 1000, radius: 42, hue: "#16a34a", highlight: "#4ade80" },
  { x: 640, y: 990, radius: 38, hue: "#22c55e", highlight: "#86efac" },
  { x: 920, y: 1005, radius: 35, hue: "#15803d", highlight: "#4ade80" },
  { x: 2040, y: 1000, radius: 40, hue: "#22c55e", highlight: "#86efac" },
  { x: 2340, y: 990, radius: 34, hue: "#16a34a", highlight: "#4ade80" },
  { x: 2620, y: 1000, radius: 42, hue: "#22c55e", highlight: "#86efac" },
  { x: 2860, y: 1005, radius: 36, hue: "#15803d", highlight: "#4ade80" },

  { x: 180, y: 1990, radius: 40, hue: "#22c55e", highlight: "#86efac" },
  { x: 460, y: 2000, radius: 34, hue: "#16a34a", highlight: "#4ade80" },
  { x: 760, y: 1985, radius: 38, hue: "#15803d", highlight: "#4ade80" },
  { x: 990, y: 2010, radius: 36, hue: "#22c55e", highlight: "#86efac" },
  { x: 2020, y: 2000, radius: 36, hue: "#16a34a", highlight: "#4ade80" },
  { x: 2290, y: 1990, radius: 42, hue: "#22c55e", highlight: "#86efac" },
  { x: 2590, y: 2005, radius: 34, hue: "#15803d", highlight: "#4ade80" },
  { x: 2840, y: 1995, radius: 40, hue: "#22c55e", highlight: "#86efac" },

  // Beside vertical cross-road
  { x: 1010, y: 240, radius: 38, hue: "#22c55e", highlight: "#86efac" },
  { x: 1000, y: 560, radius: 35, hue: "#16a34a", highlight: "#4ade80" },
  { x: 1015, y: 840, radius: 36, hue: "#15803d", highlight: "#4ade80" },
  { x: 1985, y: 260, radius: 38, hue: "#16a34a", highlight: "#4ade80" },
  { x: 1995, y: 540, radius: 34, hue: "#22c55e", highlight: "#86efac" },
  { x: 1985, y: 860, radius: 40, hue: "#15803d", highlight: "#4ade80" },

  { x: 1005, y: 2220, radius: 36, hue: "#22c55e", highlight: "#86efac" },
  { x: 1015, y: 2560, radius: 42, hue: "#16a34a", highlight: "#4ade80" },
  { x: 1000, y: 2820, radius: 34, hue: "#15803d", highlight: "#4ade80" },
  { x: 1990, y: 2240, radius: 40, hue: "#16a34a", highlight: "#4ade80" },
  { x: 1985, y: 2580, radius: 36, hue: "#22c55e", highlight: "#86efac" },
  { x: 2000, y: 2820, radius: 38, hue: "#15803d", highlight: "#4ade80" },
];

export function isOnWalkableRoadOrSidewalk(x: number, y: number): boolean {
  const onHorizontal =
    y >= ROAD_MAIN_Y - SIDEWALK_WIDTH + 24 &&
    y <= ROAD_MAIN_Y + ROAD_MAIN_HEIGHT + SIDEWALK_WIDTH - 24;
  const onVertical =
    x >= ROAD_CROSS_X - SIDEWALK_WIDTH + 24 &&
    x <= ROAD_CROSS_X + ROAD_CROSS_WIDTH + SIDEWALK_WIDTH - 24;

  if (!onHorizontal && !onVertical) {
    return false;
  }

  // Keep spawn & drop-off zone clear of initial litter clutter.
  const dxDrop = x - DROP_OFF_CENTER.x;
  const dyDrop = y - DROP_OFF_CENTER.y;
  if (dxDrop * dxDrop + dyDrop * dyDrop < 140 * 140) {
    return false;
  }

  return true;
}

const highScoreListeners = new Set<() => void>();

export function subscribeLitterHighScore(listener: () => void): () => void {
  highScoreListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === HIGH_SCORE_STORAGE_KEY) {
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    highScoreListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function readLitterHighScore(): number {
  if (typeof window === "undefined") {
    return 0;
  }

  try {
    const raw = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function getServerLitterHighScoreSnapshot(): number {
  return 0;
}

export function writeLitterHighScore(score: number): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const current = readLitterHighScore();
    if (score > current) {
      window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(score));
      highScoreListeners.forEach((listener) => listener());
      return true;
    }
  } catch {
    // Ignore storage errors.
  }

  return false;
}

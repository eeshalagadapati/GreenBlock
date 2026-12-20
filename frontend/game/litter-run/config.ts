import type {
  BuildingSpec,
  LaneDef,
  LitterKind,
  Rect,
  TreeSpec,
  Vec2,
} from "@shared/types/litter-run";

// World & round tuning
export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 3000;

export const ROUND_DURATION_SEC = 90;
export const TOTAL_LITTER_COUNT = 80;
export const BASE_BAG_CAPACITY = 10;
export const BASE_COINS_PER_ITEM = 5;
export const DEPOSIT_INTERVAL_SEC = 0.14;
export const DROP_OFF_ARROW_THRESHOLD = 0.7;

// Player base stats (read via getPlayerStats in upgrades.ts)
export const BASE_PLAYER_SPEED_PX_PER_SEC = 275;
export const PLAYER_VISUAL_RADIUS_PX = 18;
export const PLAYER_HITBOX_RADIUS_PX = 13; // Slightly forgiving collision hitbox
export const BASE_BROOM_REACH_PX = 34;
export const BASE_BROOM_HIT_RADIUS_PX = 24;
export const MAGNET_PULL_SPEED_PX_PER_SEC = 290;

export const CAMERA_LERP_SPEED = 7.5;

// Road layout
export const ROAD_MAIN_Y = 1220;
export const ROAD_MAIN_HEIGHT = 560;
export const SIDEWALK_WIDTH = 130;

export const ROAD_CROSS_X = 1220;
export const ROAD_CROSS_WIDTH = 560;

export const DROP_OFF_CENTER: Vec2 = { x: 1500, y: 1155 };
export const DROP_OFF_SIZE = { width: 152, height: 84 };
export const DROP_OFF_INTERACT_RADIUS = 96;

// Traffic lanes (horizontal + vertical, two lanes each direction)
export const ROAD_LANES: readonly LaneDef[] = [
  // Horizontal westbound (top half, moving left)
  { id: "h-west-outer", orientation: "horizontal", direction: -1, centerCoord: 1305, width: 110 },
  { id: "h-west-inner", orientation: "horizontal", direction: -1, centerCoord: 1425, width: 110 },
  // Horizontal eastbound (bottom half, moving right)
  { id: "h-east-inner", orientation: "horizontal", direction: 1, centerCoord: 1575, width: 110 },
  { id: "h-east-outer", orientation: "horizontal", direction: 1, centerCoord: 1695, width: 110 },
  // Vertical northbound (right half, moving up)
  { id: "v-north-inner", orientation: "vertical", direction: -1, centerCoord: 1575, width: 110 },
  // Vertical southbound (left half, moving down)
  { id: "v-south-inner", orientation: "vertical", direction: 1, centerCoord: 1425, width: 110 },
];

// Safe-zone zebra crossings (cars slow down here; player cannot be hit on them)
export const ZEBRA_CROSSINGS: readonly Rect[] = [
  // West intersection crossing
  { x: ROAD_CROSS_X - 64, y: ROAD_MAIN_Y, width: 64, height: ROAD_MAIN_HEIGHT },
  // East intersection crossing
  { x: ROAD_CROSS_X + ROAD_CROSS_WIDTH, y: ROAD_MAIN_Y, width: 64, height: ROAD_MAIN_HEIGHT },
  // Mid-west avenue crossing (extra safe spot along the main road)
  { x: 640, y: ROAD_MAIN_Y, width: 84, height: ROAD_MAIN_HEIGHT },
];

// Traffic tuning (all numbers exposed here for easy balancing)
export const MAX_ACTIVE_CARS = 12;
export const BASE_CAR_SPEED_PX_PER_SEC = 215;
export const TRAFFIC_RAMP_MAX_MULTIPLIER = 1.4; // +40% speed & density by end of 90s round
export const CAR_SAFE_GAP_PX = 95;
export const CAR_SPAWN_MIN_INTERVAL_SEC = 1.15;
export const CAR_SPAWN_MAX_INTERVAL_SEC = 2.4;
export const CAR_WARNING_LEAD_SEC = 1.5;

// Rush Hour event (at 45s elapsed for 10s -> heavy traffic, 2x dropped litter)
export const RUSH_HOUR_START_ELAPSED_SEC = 45;
export const RUSH_HOUR_DURATION_SEC = 10;
export const RUSH_HOUR_SPAWN_MULTIPLIER = 2.1;
export const RUSH_HOUR_SPEED_MULTIPLIER = 1.25;
export const RUSH_HOUR_DROP_INTERVAL_SEC = 1.8;

// Collision & consequences
export const HIT_STUN_DURATION_SEC = 1.0;
export const HIT_INVULNERABILITY_SEC = 1.5;
export const HIT_KNOCKBACK_SPEED_PX_PER_SEC = 420;
export const HIT_BAG_DROP_RATIO = 0.3;
export const SCREEN_SHAKE_DURATION_SEC = 0.35;
export const SCREEN_SHAKE_INTENSITY_PX = 10;

// Pooling sizes
export const POPUP_POOL_SIZE = 28;
export const MAX_LITTER_POOL = 140;

export const LITTER_KINDS: readonly LitterKind[] = [
  "wrapper",
  "bottle",
  "can",
  "banana",
  "paper",
];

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

  const dxDrop = x - DROP_OFF_CENTER.x;
  const dyDrop = y - DROP_OFF_CENTER.y;
  if (dxDrop * dxDrop + dyDrop * dyDrop < 140 * 140) {
    return false;
  }

  return true;
}

export function isPointOnZebraCrossing(x: number, y: number): boolean {
  for (let i = 0; i < ZEBRA_CROSSINGS.length; i++) {
    const c = ZEBRA_CROSSINGS[i];
    if (
      x >= c.x &&
      x <= c.x + c.width &&
      y >= c.y &&
      y <= c.y + c.height
    ) {
      return true;
    }
  }
  return false;
}

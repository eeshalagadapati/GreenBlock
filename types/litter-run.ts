export interface Vec2 {
  x: number;
  y: number;
}

export type GamePhase = "menu" | "playing" | "gameover";

export type LitterKind = "wrapper" | "bottle" | "can" | "banana" | "paper";

export type UpgradeId =
  | "bagSize"
  | "moveSpeed"
  | "broomWidth"
  | "magnet"
  | "dropValue";

export type UpgradeLevels = Record<UpgradeId, number>;

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  icon: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costGrowth: number;
  effectPerLevel: string;
}

export interface PlayerStats {
  bagCapacity: number;
  moveSpeed: number;
  broomReach: number;
  broomHitRadius: number;
  broomScale: number;
  magnetRadius: number;
  dropValueBonus: number;
  coinsPerItem: number;
}

export interface PersistedProgress {
  version: number;
  coins: number;
  highScore: number;
  upgrades: UpgradeLevels;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BuildingSpec extends Rect {
  roofColor: string;
  trimColor: string;
  accentColor: string;
}

export interface TreeSpec {
  x: number;
  y: number;
  radius: number;
  hue: string;
  highlight: string;
}

export type LaneOrientation = "horizontal" | "vertical";
export type LaneDirection = 1 | -1;

export interface LaneDef {
  id: string;
  orientation: LaneOrientation;
  direction: LaneDirection;
  /** Fixed Y coordinate for horizontal lanes, fixed X coordinate for vertical lanes. */
  centerCoord: number;
  width: number;
}

export type CarVariant = "sedan-red" | "sedan-blue" | "sedan-yellow" | "sedan-purple" | "bus" | "truck";

export interface CarWarning {
  active: boolean;
  edge: "left" | "right" | "top" | "bottom";
  /** Position along the perpendicular screen edge in CSS pixels. */
  coord: number;
}

export interface RoundResults {
  itemsCollected: number;
  itemsDeposited: number;
  baseCoins: number;
  bonusCoins: number;
  rushBonusCoins: number;
  coinsEarned: number;
  timesHit: number;
  cleanlinessPct: number;
  highScore: number;
  isNewBest: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  timeRemaining: number;
  coins: number;
  bankCoins: number;
  bagCount: number;
  bagCapacity: number;
  itemsCleaned: number;
  totalLitter: number;
  cleanlinessPct: number;
  bagFull: boolean;
  rushHourActive: boolean;
  timesHit: number;
  results: RoundResults | null;
}

export interface FloatingPopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}

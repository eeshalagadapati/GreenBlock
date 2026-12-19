export interface Vec2 {
  x: number;
  y: number;
}

export type GamePhase = "menu" | "playing" | "gameover";

export type LitterKind = "wrapper" | "bottle" | "can" | "banana" | "paper";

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

export interface RoundResults {
  itemsCollected: number;
  itemsDeposited: number;
  coinsEarned: number;
  cleanlinessPct: number;
  highScore: number;
  isNewBest: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  timeRemaining: number;
  coins: number;
  bagCount: number;
  bagCapacity: number;
  itemsCleaned: number;
  totalLitter: number;
  cleanlinessPct: number;
  bagFull: boolean;
  results: RoundResults | null;
}

export interface FloatingPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}

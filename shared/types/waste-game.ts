export type WasteCategory = "wet" | "dry" | "hazardous";

export interface WasteItem {
  id: string;
  name: string;
  emoji: string;
  category: WasteCategory;
  tip: string;
}

export type GameStatus = "menu" | "playing" | "paused" | "gameover";

export interface GameState {
  score: number;
  lives: number;
  level: number;
  combo: number;
  status: GameStatus;
}

export interface BinConfig {
  category: WasteCategory;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
}

export interface ActiveFallingItem {
  instanceId: number;
  item: WasteItem;
}

export interface BinPulse {
  id: number;
  category: WasteCategory;
  kind: "correct" | "wrong";
}

export interface ViewportPoint {
  x: number;
  y: number;
}

export type BinRectMap = Partial<Record<WasteCategory, DOMRect>>;

export type SoundName =
  | "correct"
  | "wrong"
  | "lifeLost"
  | "levelUp"
  | "gameOver"
  | "click"
  | "bgMusic";

export type ParticleVariant =
  | "wet"
  | "dry"
  | "hazardous"
  | "confetti"
  | "smoke";

export interface ParticleBurstEvent {
  id: number;
  variant: ParticleVariant;
  /** Percentage or pixel origin relative to the GameBoard */
  originX: number;
  originY: number;
}

export interface ScorePopupEvent {
  id: number;
  text: string;
  subtext?: string;
  originX: number;
  originY: number;
}

export interface ShatterEvent {
  id: number;
  emoji: string;
  originX: number;
  originY: number;
}

export type MascotMood =
  | "idle"
  | "happy"
  | "sad"
  | "excited"
  | "celebrating";

export interface MascotSpeech {
  id: number;
  kind: "reaction" | "tip" | "level";
  title: string;
  detail?: string;
}

export type TimeTheme = "day" | "sunset" | "night";

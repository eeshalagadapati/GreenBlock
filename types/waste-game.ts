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

export interface ToastFeedback {
  id: number;
  kind: "correct" | "wrong" | "miss";
  message: string;
  tip?: string;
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

import type {
  BinRectMap,
  TimeTheme,
  ViewportPoint,
  WasteCategory,
  WasteItem,
} from "@shared/types/waste-game";

export const INITIAL_LIVES = 3;
export const POINTS_PER_CORRECT = 10;
export const POINTS_PER_LEVEL = 100;
export const HIGH_SCORE_STORAGE_KEY = "greenblock_waste_segregation_high_score";

// TODO: Add difficulty multipliers (Easy / Normal / Rush) when difficulty modes land.
const BASE_FALL_SPEED_PX_PER_SEC = 58;
const SPEED_STEP_PER_LEVEL_PX_PER_SEC = 16;
const MAX_FALL_SPEED_PX_PER_SEC = 210;

export function getLevelFromScore(score: number): number {
  return Math.max(1, Math.floor(score / POINTS_PER_LEVEL) + 1);
}

export function getThemeForLevel(level: number): TimeTheme {
  const cycle = (Math.max(1, level) - 1) % 3;
  if (cycle === 1) return "sunset";
  if (cycle === 2) return "night";
  return "day";
}

export function getComboLabel(combo: number): string | null {
  if (combo >= 10) return "UNSTOPPABLE!";
  if (combo >= 5) return "Great!";
  if (combo >= 3) return "Nice!";
  return null;
}

export function getComboTier(combo: number): 0 | 1 | 2 | 3 {
  if (combo >= 10) return 3;
  if (combo >= 5) return 2;
  if (combo >= 3) return 1;
  return 0;
}

export function getFallSpeed(level: number): number {
  return Math.min(
    MAX_FALL_SPEED_PX_PER_SEC,
    BASE_FALL_SPEED_PX_PER_SEC + (level - 1) * SPEED_STEP_PER_LEVEL_PX_PER_SEC,
  );
}

export function getNextRandomItem(
  items: readonly WasteItem[],
  previousItemId: string | null,
): WasteItem {
  if (items.length <= 1) {
    return items[0];
  }

  const candidates = previousItemId
    ? items.filter((item) => item.id !== previousItemId)
    : items;

  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}

const BIN_HIT_PADDING_PX = 10;

export function findHitBin(
  point: ViewportPoint,
  rects: BinRectMap,
): WasteCategory | null {
  const categories: readonly WasteCategory[] = ["wet", "dry", "hazardous"];

  for (const category of categories) {
    const rect = rects[category];
    if (!rect) continue;

    const insideX =
      point.x >= rect.left - BIN_HIT_PADDING_PX &&
      point.x <= rect.right + BIN_HIT_PADDING_PX;
    const insideY =
      point.y >= rect.top - BIN_HIT_PADDING_PX &&
      point.y <= rect.bottom + BIN_HIT_PADDING_PX;

    if (insideX && insideY) {
      return category;
    }
  }

  return null;
}

export function extractViewportPoint(
  event: MouseEvent | TouchEvent | PointerEvent,
  fallbackPagePoint: ViewportPoint,
): ViewportPoint {
  if ("changedTouches" in event && event.changedTouches.length > 0) {
    const touch = event.changedTouches[0];
    return { x: touch.clientX, y: touch.clientY };
  }

  if ("clientX" in event && typeof event.clientX === "number") {
    return { x: event.clientX, y: event.clientY };
  }

  return {
    x: fallbackPagePoint.x - window.scrollX,
    y: fallbackPagePoint.y - window.scrollY,
  };
}

const highScoreListeners = new Set<() => void>();

export function subscribeHighScore(listener: () => void): () => void {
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

export function readHighScore(): number {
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

export function getServerHighScoreSnapshot(): number {
  return 0;
}

export function writeHighScore(score: number): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const current = readHighScore();
    if (score > current) {
      window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(score));
      highScoreListeners.forEach((listener) => listener());
    }
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

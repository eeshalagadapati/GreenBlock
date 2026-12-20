import {
  BASE_BAG_CAPACITY,
  BASE_BROOM_HIT_RADIUS_PX,
  BASE_BROOM_REACH_PX,
  BASE_COINS_PER_ITEM,
  BASE_PLAYER_SPEED_PX_PER_SEC,
} from "@frontend/game/litter-run/config";
import type {
  PersistedProgress,
  PlayerStats,
  UpgradeDef,
  UpgradeId,
  UpgradeLevels,
} from "@shared/types/litter-run";

export const PROGRESS_STORAGE_VERSION = 1;
export const PROGRESS_STORAGE_KEY = "greenblock_litter_run_progress_v1";
const LEGACY_HIGH_SCORE_KEY = "greenblock_litter_run_high_score";

export const DEFAULT_UPGRADE_LEVELS: UpgradeLevels = {
  bagSize: 0,
  moveSpeed: 0,
  broomWidth: 0,
  magnet: 0,
  dropValue: 0,
};

export const UPGRADE_DEFS: readonly UpgradeDef[] = [
  {
    id: "bagSize",
    name: "Bigger Bag",
    icon: "🎒",
    description: "Carry more litter before returning to the drop-off.",
    maxLevel: 5,
    baseCost: 25,
    costGrowth: 1.7,
    effectPerLevel: "+5 capacity",
  },
  {
    id: "moveSpeed",
    name: "Turbo Sneakers",
    icon: "👟",
    description: "Sprint faster across roads and sidewalks.",
    maxLevel: 5,
    baseCost: 30,
    costGrowth: 1.75,
    effectPerLevel: "+8% speed",
  },
  {
    id: "broomWidth",
    name: "Wide Broom",
    icon: "🧹",
    description: "Sweep a wider arc to scoop nearby litter easily.",
    maxLevel: 5,
    baseCost: 35,
    costGrowth: 1.75,
    effectPerLevel: "+15% sweep width",
  },
  {
    id: "magnet",
    name: "Litter Magnet",
    icon: "🧲",
    description: "Automatically pulls nearby litter toward you.",
    maxLevel: 5,
    baseCost: 45,
    costGrowth: 1.85,
    effectPerLevel: "Wider pull radius",
  },
  {
    id: "dropValue",
    name: "Bonus Recycling",
    icon: "🪙",
    description: "Earn extra coins for every item deposited.",
    maxLevel: 5,
    baseCost: 40,
    costGrowth: 1.8,
    effectPerLevel: "+1 coin/item",
  },
];

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return Math.round(def.baseCost * Math.pow(def.costGrowth, currentLevel));
}

export function getPlayerStats(levels: UpgradeLevels): PlayerStats {
  const bagCapacity = BASE_BAG_CAPACITY + levels.bagSize * 5;
  const moveSpeed = Math.round(
    BASE_PLAYER_SPEED_PX_PER_SEC * (1 + levels.moveSpeed * 0.08),
  );
  const broomScale = 1 + levels.broomWidth * 0.15;
  const broomHitRadius = BASE_BROOM_HIT_RADIUS_PX * broomScale;
  const broomReach = BASE_BROOM_REACH_PX * (1 + levels.broomWidth * 0.06);
  const magnetRadius = levels.magnet > 0 ? 55 + levels.magnet * 28 : 0;
  const dropValueBonus = levels.dropValue;
  const coinsPerItem = BASE_COINS_PER_ITEM + dropValueBonus;

  return {
    bagCapacity,
    moveSpeed,
    broomReach,
    broomHitRadius,
    broomScale,
    magnetRadius,
    dropValueBonus,
    coinsPerItem,
  };
}

export function formatUpgradePreview(
  id: UpgradeId,
  currentLevel: number,
  maxLevel: number,
): string {
  const levels: UpgradeLevels = { ...DEFAULT_UPGRADE_LEVELS, [id]: currentLevel };
  const current = getPlayerStats(levels);

  if (currentLevel >= maxLevel) {
    switch (id) {
      case "bagSize":
        return `Bag: ${current.bagCapacity} (MAX)`;
      case "moveSpeed":
        return `Speed: ${current.moveSpeed} (MAX)`;
      case "broomWidth":
        return `Width: ${Math.round(current.broomScale * 100)}% (MAX)`;
      case "magnet":
        return `Pull: ${current.magnetRadius}px (MAX)`;
      case "dropValue":
        return `Value: ${current.coinsPerItem} coins (MAX)`;
    }
  }

  const nextLevels: UpgradeLevels = {
    ...DEFAULT_UPGRADE_LEVELS,
    [id]: currentLevel + 1,
  };
  const next = getPlayerStats(nextLevels);

  switch (id) {
    case "bagSize":
      return `Bag: ${current.bagCapacity} → ${next.bagCapacity}`;
    case "moveSpeed":
      return `Speed: ${current.moveSpeed} → ${next.moveSpeed}`;
    case "broomWidth":
      return `Width: ${Math.round(current.broomScale * 100)}% → ${Math.round(next.broomScale * 100)}%`;
    case "magnet":
      return `Pull: ${current.magnetRadius}px → ${next.magnetRadius}px`;
    case "dropValue":
      return `Value: ${current.coinsPerItem} → ${next.coinsPerItem} coins`;
  }
}

export const DEFAULT_PROGRESS: PersistedProgress = {
  version: PROGRESS_STORAGE_VERSION,
  coins: 0,
  highScore: 0,
  upgrades: { ...DEFAULT_UPGRADE_LEVELS },
};

function sanitizeLevel(value: unknown, maxLevel: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(maxLevel, Math.floor(value)));
}

function sanitizeNumber(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return 0;
  return Math.floor(value);
}

let hasCachedSnapshot = false;
let cachedRaw: string | null = null;
let cachedLegacyRaw: string | null = null;
let cachedSnapshot: PersistedProgress = DEFAULT_PROGRESS;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === PROGRESS_STORAGE_KEY ||
      event.key === LEGACY_HIGH_SCORE_KEY
    ) {
      hasCachedSnapshot = false;
      cachedRaw = null;
      cachedLegacyRaw = null;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function getServerProgressSnapshot(): PersistedProgress {
  return DEFAULT_PROGRESS;
}

export function readProgress(): PersistedProgress {
  if (typeof window === "undefined") {
    return DEFAULT_PROGRESS;
  }

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);

    if (hasCachedSnapshot && raw !== null && raw === cachedRaw) {
      return cachedSnapshot;
    }

    if (!raw) {
      // One-time safe migration from legacy high-score key if present.
      const legacyRaw = window.localStorage.getItem(LEGACY_HIGH_SCORE_KEY);
      if (hasCachedSnapshot && cachedRaw === null && legacyRaw === cachedLegacyRaw) {
        return cachedSnapshot;
      }

      const legacyHigh = legacyRaw ? sanitizeNumber(Number.parseInt(legacyRaw, 10)) : 0;
      cachedRaw = null;
      cachedLegacyRaw = legacyRaw;
      cachedSnapshot =
        legacyHigh > 0
          ? {
              version: PROGRESS_STORAGE_VERSION,
              coins: 0,
              highScore: legacyHigh,
              upgrades: { ...DEFAULT_UPGRADE_LEVELS },
            }
          : DEFAULT_PROGRESS;
      hasCachedSnapshot = true;
      return cachedSnapshot;
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      cachedRaw = raw;
      cachedLegacyRaw = null;
      cachedSnapshot = DEFAULT_PROGRESS;
      hasCachedSnapshot = true;
      return cachedSnapshot;
    }

    const obj = parsed as Record<string, unknown>;
    if (obj.version !== PROGRESS_STORAGE_VERSION) {
      cachedRaw = raw;
      cachedLegacyRaw = null;
      cachedSnapshot = DEFAULT_PROGRESS;
      hasCachedSnapshot = true;
      return cachedSnapshot;
    }

    const rawUpgrades =
      typeof obj.upgrades === "object" && obj.upgrades !== null
        ? (obj.upgrades as Record<string, unknown>)
        : {};

    const next: PersistedProgress = {
      version: PROGRESS_STORAGE_VERSION,
      coins: sanitizeNumber(obj.coins),
      highScore: sanitizeNumber(obj.highScore),
      upgrades: {
        bagSize: sanitizeLevel(rawUpgrades.bagSize, 5),
        moveSpeed: sanitizeLevel(rawUpgrades.moveSpeed, 5),
        broomWidth: sanitizeLevel(rawUpgrades.broomWidth, 5),
        magnet: sanitizeLevel(rawUpgrades.magnet, 5),
        dropValue: sanitizeLevel(rawUpgrades.dropValue, 5),
      },
    };

    cachedRaw = raw;
    cachedLegacyRaw = null;
    cachedSnapshot = next;
    hasCachedSnapshot = true;
    return cachedSnapshot;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function writeProgress(next: PersistedProgress): void {
  if (typeof window === "undefined") return;

  const snapshot: PersistedProgress = {
    version: next.version,
    coins: next.coins,
    highScore: next.highScore,
    upgrades: { ...next.upgrades },
  };

  try {
    const serialized = JSON.stringify(snapshot);
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedLegacyRaw = null;
    cachedSnapshot = snapshot;
    hasCachedSnapshot = true;
    notifyListeners();
  } catch {
    // Ignore storage quota or private mode errors.
  }
}

export function addRoundEarnings(
  earnedCoins: number,
): { highScore: number; isNewBest: boolean; bankCoins: number } {
  const current = readProgress();
  const isNewBest = earnedCoins > current.highScore;
  const nextHigh = isNewBest ? earnedCoins : current.highScore;
  const nextBank = current.coins + Math.max(0, Math.floor(earnedCoins));

  writeProgress({
    ...current,
    coins: nextBank,
    highScore: nextHigh,
  });

  return { highScore: nextHigh, isNewBest, bankCoins: nextBank };
}

export function purchaseUpgrade(id: UpgradeId): boolean {
  const def = UPGRADE_DEFS.find((item) => item.id === id);
  if (!def) return false;

  const current = readProgress();
  const level = current.upgrades[id];
  if (level >= def.maxLevel) return false;

  const cost = getUpgradeCost(def, level);
  if (current.coins < cost) return false;

  writeProgress({
    ...current,
    coins: current.coins - cost,
    upgrades: {
      ...current.upgrades,
      [id]: level + 1,
    },
  });

  return true;
}

export function resetAllProgress(): void {
  writeProgress({
    version: PROGRESS_STORAGE_VERSION,
    coins: 0,
    highScore: 0,
    upgrades: { ...DEFAULT_UPGRADE_LEVELS },
  });
}

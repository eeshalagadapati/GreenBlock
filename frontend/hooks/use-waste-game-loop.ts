"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WASTE_ITEMS } from "@frontend/data/waste-items";
import type { ActiveFallingItem, GameStatus } from "@shared/types/waste-game";
import { getFallSpeed, getNextRandomItem } from "@frontend/utils/waste-game";

const INITIAL_ITEM_Y_PX = 16;
const SPAWN_DELAY_MS = 280;
const MAX_FRAME_DELTA_SEC = 0.05;
const FALLING_ITEM_HEIGHT_ESTIMATE_PX = 116;

interface UseWasteGameLoopOptions {
  status: GameStatus;
  level: number;
  boardHeight: number;
  onItemMissed: (item: ActiveFallingItem) => void;
}

export function useWasteGameLoop({
  status,
  level,
  boardHeight,
  onItemMissed,
}: UseWasteGameLoopOptions) {
  const [activeItem, setActiveItem] = useState<ActiveFallingItem | null>(null);
  const [itemY, setItemY] = useState<number>(INITIAL_ITEM_Y_PX);

  const instanceCounterRef = useRef(0);
  const lastItemIdRef = useRef<string | null>(null);
  const activeItemRef = useRef<ActiveFallingItem | null>(null);
  const itemYRef = useRef<number>(INITIAL_ITEM_Y_PX);
  const isDraggingRef = useRef(false);
  const spawnTimerRef = useRef<number | null>(null);
  const onItemMissedRef = useRef(onItemMissed);
  const levelRef = useRef(level);
  const boardHeightRef = useRef(boardHeight);

  useEffect(() => {
    onItemMissedRef.current = onItemMissed;
  }, [onItemMissed]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    boardHeightRef.current = boardHeight;
  }, [boardHeight]);

  const clearSpawnTimer = useCallback(() => {
    if (spawnTimerRef.current !== null) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
  }, []);

  const spawnItem = useCallback(() => {
    const nextWaste = getNextRandomItem(WASTE_ITEMS, lastItemIdRef.current);
    lastItemIdRef.current = nextWaste.id;
    instanceCounterRef.current += 1;

    const nextActive: ActiveFallingItem = {
      instanceId: instanceCounterRef.current,
      item: nextWaste,
    };

    activeItemRef.current = nextActive;
    itemYRef.current = INITIAL_ITEM_Y_PX;
    isDraggingRef.current = false;

    setActiveItem(nextActive);
    setItemY(INITIAL_ITEM_Y_PX);
  }, []);

  const scheduleNextSpawn = useCallback(
    (delayMs: number = SPAWN_DELAY_MS) => {
      clearSpawnTimer();
      spawnTimerRef.current = window.setTimeout(() => {
        spawnTimerRef.current = null;
        spawnItem();
      }, delayMs);
    },
    [clearSpawnTimer, spawnItem],
  );

  const consumeActiveItem = useCallback(
    (shouldSpawnNext: boolean) => {
      activeItemRef.current = null;
      isDraggingRef.current = false;
      setActiveItem(null);

      if (shouldSpawnNext) {
        scheduleNextSpawn();
      } else {
        clearSpawnTimer();
      }
    },
    [clearSpawnTimer, scheduleNextSpawn],
  );

  const setDragging = useCallback((dragging: boolean) => {
    isDraggingRef.current = dragging;
  }, []);

  const resetLoop = useCallback(() => {
    clearSpawnTimer();
    activeItemRef.current = null;
    itemYRef.current = INITIAL_ITEM_Y_PX;
    isDraggingRef.current = false;
    lastItemIdRef.current = null;
    setActiveItem(null);
    setItemY(INITIAL_ITEM_Y_PX);
  }, [clearSpawnTimer]);

  // Spawn first item whenever entering a fresh game (or resuming with no item).
  useEffect(() => {
    if (status === "playing" && activeItemRef.current === null) {
      scheduleNextSpawn(120);
    }

    if (status !== "playing") {
      clearSpawnTimer();
    }

    return () => {
      clearSpawnTimer();
    };
  }, [status, clearSpawnTimer, scheduleNextSpawn]);

  // Main requestAnimationFrame loop.
  useEffect(() => {
    if (status !== "playing") {
      return;
    }

    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(
        MAX_FRAME_DELTA_SEC,
        Math.max(0, (now - lastTimestamp) / 1000),
      );
      lastTimestamp = now;

      const currentItem = activeItemRef.current;

      if (currentItem && !isDraggingRef.current) {
        // TODO: Apply slow-motion power-up multiplier here when power-ups land.
        const speed = getFallSpeed(levelRef.current);
        const nextY = itemYRef.current + speed * deltaSec;
        const maxBottomY = Math.max(
          INITIAL_ITEM_Y_PX + 120,
          boardHeightRef.current - FALLING_ITEM_HEIGHT_ESTIMATE_PX,
        );

        if (nextY >= maxBottomY) {
          activeItemRef.current = null;
          setActiveItem(null);
          onItemMissedRef.current(currentItem);
          scheduleNextSpawn();
        } else {
          itemYRef.current = nextY;
          setItemY(nextY);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [status, scheduleNextSpawn]);

  return {
    activeItem,
    itemY,
    setDragging,
    consumeActiveItem,
    resetLoop,
  };
}

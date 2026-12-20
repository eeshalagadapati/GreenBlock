"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "framer-motion";
import { FullscreenToggle } from "@frontend/components/fullscreen-toggle";
import { LitterRunHUD } from "@frontend/components/litter-run/LitterRunHUD";
import { ShopOverlay } from "@frontend/components/litter-run/ShopOverlay";
import { VirtualJoystick } from "@frontend/components/litter-run/VirtualJoystick";
import { useFullscreen } from "@frontend/hooks/use-fullscreen";
import {
  BASE_BAG_CAPACITY,
  ROUND_DURATION_SEC,
  TOTAL_LITTER_COUNT,
} from "@frontend/game/litter-run/config";
import { LitterRunEngine } from "@frontend/game/litter-run/LitterRunEngine";
import {
  getServerProgressSnapshot,
  readProgress,
  subscribeProgress,
} from "@frontend/game/litter-run/upgrades";
import type { HudSnapshot, Vec2 } from "@shared/types/litter-run";

const INITIAL_SNAPSHOT: HudSnapshot = {
  phase: "menu",
  timeRemaining: ROUND_DURATION_SEC,
  coins: 0,
  bankCoins: 0,
  bagCount: 0,
  bagCapacity: BASE_BAG_CAPACITY,
  itemsCleaned: 0,
  totalLitter: TOTAL_LITTER_COUNT,
  cleanlinessPct: 0,
  bagFull: false,
  rushHourActive: false,
  timesHit: 0,
  results: null,
};

export function LitterRunGame() {
  const {
    targetRef: fullscreenRef,
    isSupported: isFullscreenSupported,
    isFullscreen,
    toggleFullscreen,
  } = useFullscreen<HTMLElement>();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<LitterRunEngine | null>(null);
  const [snapshot, setSnapshot] = useState<HudSnapshot>(INITIAL_SNAPSHOT);
  const [shopOpen, setShopOpen] = useState(false);

  const progress = useSyncExternalStore(
    subscribeProgress,
    readProgress,
    getServerProgressSnapshot,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new LitterRunEngine(canvas, (nextSnapshot) => {
      setSnapshot(nextSnapshot);
    });
    engineRef.current = engine;

    const observer = new ResizeObserver(() => {
      engine.resize();
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback(() => {
    setShopOpen(false);
    engineRef.current?.startRound();
  }, []);

  const handleJoystickChange = useCallback((vec: Vec2) => {
    engineRef.current?.setJoystickVector(vec);
  }, []);

  const handlePurchaseSuccess = useCallback(() => {
    engineRef.current?.syncUpgrades();
  }, []);

  return (
    <section
      ref={fullscreenRef}
      aria-label="Litter Run mini-game"
      style={{ touchAction: "none" }}
      className={`relative flex w-full select-none overflow-hidden bg-[#87cf6e] shadow-[0_24px_48px_-24px_rgba(17,24,17,0.3)] ${
        isFullscreen
          ? "h-dvh max-w-none rounded-none border-0"
          : "h-[540px] max-w-[960px] rounded-[28px] border-2 border-b-[6px] border-white border-b-[#b8cf96] sm:h-[600px]"
      }`}
    >
      {/* 2D Canvas */}
      <canvas
        ref={canvasRef}
        style={{ touchAction: "none" }}
        className="block h-full w-full"
      />

      {/* Fullscreen toggle on Start & Results screens */}
      {snapshot.phase !== "playing" && !shopOpen && (
        <FullscreenToggle
          isSupported={isFullscreenSupported}
          isFullscreen={isFullscreen}
          onToggle={() => void toggleFullscreen()}
          tone="dark"
          className="absolute right-3 top-3 z-40 sm:right-4 sm:top-4"
        />
      )}

      {/* Active HUD & Mobile Joystick */}
      {snapshot.phase === "playing" && (
        <>
          <LitterRunHUD
            snapshot={snapshot}
            isFullscreenSupported={isFullscreenSupported}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => void toggleFullscreen()}
          />
          <VirtualJoystick onChange={handleJoystickChange} />
        </>
      )}

      {/* Start Screen Overlay */}
      {snapshot.phase === "menu" && !shopOpen && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0d1910]/58 px-6 text-center backdrop-blur-[2px]">
          <div
            aria-hidden="true"
            className="mb-3 flex h-18 w-18 items-center justify-center rounded-[24px] border-2 border-white bg-[#d2ef63] text-4xl shadow-lg"
          >
            🧹
          </div>
          <h2 className="text-[2rem] font-extrabold tracking-[-0.03em] text-white drop-shadow sm:text-[2.4rem]">
            Litter Run
          </h2>
          <p className="mt-2 max-w-[430px] text-[0.94rem] font-medium leading-relaxed text-emerald-50">
            Sweep up street litter, dodge traffic, use zebra crossings safely,
            and deposit at the green recycling zone!
          </p>
          <p className="mt-2 text-[0.78rem] font-semibold text-[#d2ef63]">
            Desktop: WASD / Arrows • Mobile: Virtual Joystick
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-4 py-1 text-[0.84rem] font-extrabold tabular-nums text-amber-950 shadow">
              <span aria-hidden="true">🪙</span>
              <span>{progress.coins} coins</span>
            </div>

            {progress.highScore > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-lime-300 bg-lime-100 px-4 py-1 text-[0.84rem] font-extrabold tabular-nums text-lime-950 shadow">
                <span aria-hidden="true">🏆</span>
                <span>Best: {progress.highScore}</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStart}
              aria-label="Start Litter Run"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-8 py-3 text-[1.02rem] font-extrabold text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#15803d] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d2ef63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1910]"
            >
              <span aria-hidden="true">▶</span>
              <span>Start Run</span>
            </button>

            <button
              type="button"
              onClick={() => setShopOpen(true)}
              aria-label="Open Upgrades Shop"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-b-4 border-[#92400e] bg-amber-400 px-7 py-3 text-[1rem] font-extrabold text-[#111314] shadow-xl transition-transform hover:scale-105 hover:bg-amber-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1910]"
            >
              <span aria-hidden="true">🛠️</span>
              <span>Shop</span>
            </button>
          </div>
        </div>
      )}

      {/* Results Screen Overlay */}
      {snapshot.phase === "gameover" && snapshot.results && !shopOpen && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto bg-[#0d1910]/72 px-5 py-6 text-center backdrop-blur-[3px]">
          <div aria-hidden="true" className="mb-1.5 text-4xl sm:text-5xl">
            {snapshot.results.isNewBest ? "🏆" : "🎉"}
          </div>
          <h2 className="text-[1.75rem] font-extrabold tracking-[-0.03em] text-white sm:text-[2.15rem]">
            {snapshot.results.isNewBest ? "New High Score!" : "Time's Up!"}
          </h2>

          <div className="mt-4 grid w-full max-w-[460px] grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            <div className="rounded-2xl border-b-4 border-emerald-200 bg-white px-2.5 py-2.5 shadow">
              <div className="text-[0.64rem] font-bold uppercase tracking-wider text-[#5a605d]">
                Cleaned
              </div>
              <div className="mt-0.5 text-[1.45rem] font-extrabold leading-none tabular-nums text-[#111314]">
                {snapshot.results.itemsCollected}
              </div>
            </div>

            <div className="rounded-2xl border-b-4 border-amber-300 bg-amber-50 px-2.5 py-2.5 shadow">
              <div className="text-[0.64rem] font-bold uppercase tracking-wider text-amber-800">
                Coins Earned
              </div>
              <div className="mt-0.5 text-[1.45rem] font-extrabold leading-none tabular-nums text-amber-950">
                {snapshot.results.coinsEarned}
              </div>
            </div>

            <div className="rounded-2xl border-b-4 border-rose-200 bg-rose-50 px-2.5 py-2.5 shadow">
              <div className="text-[0.64rem] font-bold uppercase tracking-wider text-rose-800">
                Times Hit
              </div>
              <div className="mt-0.5 text-[1.45rem] font-extrabold leading-none tabular-nums text-rose-950">
                {snapshot.results.timesHit}
              </div>
            </div>

            <div className="rounded-2xl border-b-4 border-sky-200 bg-sky-50 px-2.5 py-2.5 shadow">
              <div className="text-[0.64rem] font-bold uppercase tracking-wider text-sky-800">
                Clean %
              </div>
              <div className="mt-0.5 text-[1.45rem] font-extrabold leading-none tabular-nums text-sky-950">
                {snapshot.results.cleanlinessPct}%
              </div>
            </div>
          </div>

          {/* Coin breakdown */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-[0.78rem] font-semibold text-white">
            <span>Base: 🪙 {snapshot.results.baseCoins}</span>
            <span>Upgrade Bonus: +🪙 {snapshot.results.bonusCoins}</span>
            {snapshot.results.rushBonusCoins > 0 && (
              <span className="text-[#d2ef63]">
                Rush 2x: +🪙 {snapshot.results.rushBonusCoins}
              </span>
            )}
            <span className="text-amber-300">
              Bank: 🪙 {progress.coins}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStart}
              aria-label="Play Litter Run again"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-8 py-3 text-[1rem] font-extrabold text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#15803d] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d2ef63]"
            >
              <span aria-hidden="true">↻</span>
              <span>Play Again</span>
            </button>

            <button
              type="button"
              onClick={() => setShopOpen(true)}
              aria-label="Open Upgrades Shop"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-b-4 border-[#92400e] bg-amber-400 px-7 py-3 text-[1rem] font-extrabold text-[#111314] shadow-xl transition-transform hover:scale-105 hover:bg-amber-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span aria-hidden="true">🛠️</span>
              <span>Shop</span>
            </button>
          </div>
        </div>
      )}

      {/* Upgrades Shop Overlay */}
      <AnimatePresence>
        {shopOpen && (
          <ShopOverlay
            progress={progress}
            onClose={() => setShopOpen(false)}
            onPurchaseSuccess={handlePurchaseSuccess}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FullscreenToggle } from "@/components/fullscreen-toggle";
import { LitterRunHUD } from "@/components/litter-run/LitterRunHUD";
import { VirtualJoystick } from "@/components/litter-run/VirtualJoystick";
import { useFullscreen } from "@/hooks/use-fullscreen";
import {
  getServerLitterHighScoreSnapshot,
  INITIAL_BAG_CAPACITY,
  readLitterHighScore,
  ROUND_DURATION_SEC,
  subscribeLitterHighScore,
  TOTAL_LITTER_COUNT,
} from "@/game/litter-run/config";
import { LitterRunEngine } from "@/game/litter-run/LitterRunEngine";
import type { HudSnapshot, Vec2 } from "@/types/litter-run";

const INITIAL_SNAPSHOT: HudSnapshot = {
  phase: "menu",
  timeRemaining: ROUND_DURATION_SEC,
  coins: 0,
  bagCount: 0,
  bagCapacity: INITIAL_BAG_CAPACITY,
  itemsCleaned: 0,
  totalLitter: TOTAL_LITTER_COUNT,
  cleanlinessPct: 0,
  bagFull: false,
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

  const highScore = useSyncExternalStore(
    subscribeLitterHighScore,
    readLitterHighScore,
    getServerLitterHighScoreSnapshot,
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
    engineRef.current?.startRound();
  }, []);

  const handleJoystickChange = useCallback((vec: Vec2) => {
    engineRef.current?.setJoystickVector(vec);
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
      {snapshot.phase !== "playing" && (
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
      {snapshot.phase === "menu" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0d1910]/55 px-6 text-center backdrop-blur-[2px]">
          <div
            aria-hidden="true"
            className="mb-3 flex h-18 w-18 items-center justify-center rounded-[24px] border-2 border-white bg-[#d2ef63] text-4xl shadow-lg"
          >
            🧹
          </div>
          <h2 className="text-[2rem] font-extrabold tracking-[-0.03em] text-white drop-shadow sm:text-[2.4rem]">
            Litter Run
          </h2>
          <p className="mt-2 max-w-[420px] text-[0.95rem] font-medium leading-relaxed text-emerald-50">
            Sweep up street litter, fill your bag, and rush to the green recycling
            drop-off before time runs out!
          </p>
          <p className="mt-2 text-[0.78rem] font-semibold text-[#d2ef63]">
            Desktop: WASD / Arrow Keys • Mobile: Virtual Joystick
          </p>

          {highScore > 0 && (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-4 py-1 text-[0.84rem] font-extrabold text-amber-950 shadow">
              <span aria-hidden="true">🏆</span>
              <span>Best: {highScore} coins</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            aria-label="Start Litter Run"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-9 py-3.5 text-[1.05rem] font-extrabold text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#15803d] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d2ef63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1910]"
          >
            <span aria-hidden="true">▶</span>
            <span>Start Run</span>
          </button>
        </div>
      )}

      {/* Results Screen Overlay */}
      {snapshot.phase === "gameover" && snapshot.results && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0d1910]/68 px-6 text-center backdrop-blur-[3px]">
          <div aria-hidden="true" className="mb-2 text-5xl">
            {snapshot.results.isNewBest ? "🏆" : "🎉"}
          </div>
          <h2 className="text-[1.9rem] font-extrabold tracking-[-0.03em] text-white sm:text-[2.25rem]">
            {snapshot.results.isNewBest ? "New High Score!" : "Time's Up!"}
          </h2>
          <p className="mt-1 text-[0.92rem] font-medium text-emerald-100">
            Road cleanliness: {snapshot.results.cleanlinessPct}%
          </p>

          <div className="mt-5 grid w-full max-w-[400px] grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border-b-4 border-emerald-200 bg-white px-2.5 py-3 shadow">
              <div className="text-[0.66rem] font-bold uppercase tracking-wider text-[#5a605d]">
                Collected
              </div>
              <div className="mt-1 text-[1.5rem] font-extrabold leading-none tabular-nums text-[#111314]">
                {snapshot.results.itemsCollected}
              </div>
            </div>

            <div className="rounded-2xl border-b-4 border-amber-300 bg-amber-50 px-2.5 py-3 shadow">
              <div className="text-[0.66rem] font-bold uppercase tracking-wider text-amber-800">
                Coins
              </div>
              <div className="mt-1 text-[1.5rem] font-extrabold leading-none tabular-nums text-amber-950">
                {snapshot.results.coinsEarned}
              </div>
            </div>

            <div className="rounded-2xl border-b-4 border-lime-300 bg-lime-50 px-2.5 py-3 shadow">
              <div className="text-[0.66rem] font-bold uppercase tracking-wider text-lime-900">
                High Score
              </div>
              <div className="mt-1 text-[1.5rem] font-extrabold leading-none tabular-nums text-lime-950">
                {snapshot.results.highScore}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            aria-label="Play Litter Run again"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-9 py-3.5 text-[1.02rem] font-extrabold text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#15803d] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d2ef63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1910]"
          >
            <span aria-hidden="true">↻</span>
            <span>Play Again</span>
          </button>
        </div>
      )}
    </section>
  );
}

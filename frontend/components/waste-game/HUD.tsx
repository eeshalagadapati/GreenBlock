"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FullscreenToggle } from "@frontend/components/fullscreen-toggle";
import { ParticleBurst } from "@frontend/components/waste-game/ParticleBurst";
import type { GameState, TimeTheme } from "@shared/types/waste-game";
import {
  getServerSoundMutedSnapshot,
  readSoundMuted,
  subscribeSoundMuted,
} from "@frontend/utils/sound";
import { getComboLabel, getComboTier, INITIAL_LIVES } from "@frontend/utils/waste-game";

interface HUDProps {
  state: GameState;
  theme: TimeTheme;
  comboBreakKey: number;
  isFullscreenSupported: boolean;
  isFullscreen: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

export function HUD({
  state,
  theme,
  comboBreakKey,
  isFullscreenSupported,
  isFullscreen,
  onTogglePause,
  onToggleMute,
  onToggleFullscreen,
}: HUDProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMuted = useSyncExternalStore(
    subscribeSoundMuted,
    readSoundMuted,
    getServerSoundMutedSnapshot,
  );

  const isPaused = state.status === "paused";
  const isNight = theme === "night";
  const comboTier = getComboTier(state.combo);
  const comboLabel = getComboLabel(state.combo);
  const multiplier = Math.max(1, state.combo);

  const flameColor =
    comboTier === 3
      ? "bg-gradient-to-r from-rose-500 via-orange-400 to-yellow-300"
      : comboTier === 2
        ? "bg-gradient-to-r from-orange-500 to-amber-300"
        : "bg-gradient-to-r from-amber-400 to-yellow-200";

  return (
    <div
      className={`relative z-30 flex flex-wrap items-center justify-between gap-2.5 border-b px-3.5 py-2.5 backdrop-blur-sm transition-colors duration-700 sm:gap-3 sm:px-5 sm:py-3 ${
        isNight
          ? "border-white/10 bg-[#0f172a]/70 text-white"
          : "border-black/[0.06] bg-white/80 text-[#111314]"
      }`}
    >
      {/* Score, Level, and Combo Flames */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <div className="flex items-center gap-1.5 rounded-2xl bg-[#111314] px-3 py-1.5 text-white shadow-sm sm:px-3.5">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#d2ef63]">
            Score
          </span>
          <motion.span
            key={state.score}
            initial={prefersReducedMotion ? false : { scale: 1.28 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.18 }}
            className="text-[1rem] font-extrabold tabular-nums sm:text-[1.1rem]"
          >
            {state.score}
          </motion.span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 sm:px-3.5 ${
            isNight
              ? "border-emerald-400/35 bg-emerald-950/60 text-emerald-100"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <span
            className={`text-[0.68rem] font-bold uppercase tracking-wider ${
              isNight ? "text-emerald-300" : "text-emerald-700"
            }`}
          >
            Lv
          </span>
          <span className="text-[1rem] font-extrabold tabular-nums sm:text-[1.05rem]">
            {state.level}
          </span>
        </div>

        {/* Combo meter with escalating flames & smoke puff on break */}
        <div className="relative flex items-center">
          <AnimatePresence>
            {state.combo > 0 && (
              <motion.div
                key="combo-chip"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="relative"
              >
                {comboTier > 0 && !prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{
                      opacity: comboTier === 3 ? [0.7, 1, 0.7] : [0.45, 0.8, 0.45],
                      scale: comboTier === 3 ? [1, 1.18, 1] : [1, 1.1, 1],
                    }}
                    transition={{
                      duration: comboTier === 3 ? 0.5 : 0.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={`pointer-events-none absolute -inset-1 rounded-full blur-[5px] ${flameColor}`}
                  />
                )}

                <motion.div
                  key={state.combo}
                  initial={prefersReducedMotion ? false : { scale: 0.82 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 460, damping: 18 }}
                  className={`relative inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.78rem] font-extrabold shadow-sm ${
                    comboTier === 3
                      ? "border-yellow-200 bg-gradient-to-r from-rose-600 to-orange-500 text-white"
                      : comboTier === 2
                        ? "border-orange-300 bg-orange-500 text-white"
                        : comboTier === 1
                          ? "border-amber-400 bg-amber-300 text-[#111314]"
                          : "border-amber-300 bg-amber-100 text-amber-900"
                  }`}
                >
                  <span aria-hidden="true">
                    {comboTier === 3 ? "🔥🔥" : "🔥"}
                  </span>
                  <span>x{multiplier}</span>
                  {comboLabel && (
                    <span className="ml-0.5 text-[0.7rem] tracking-tight">
                      {comboLabel}
                    </span>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {comboBreakKey > 0 && (
            <ParticleBurst
              key={comboBreakKey}
              burstKey={comboBreakKey}
              variant="smoke"
              originX={28}
              originY={14}
            />
          )}
        </div>
      </div>

      {/* Lives, Mute, and Pause */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div
          aria-label={`${state.lives} of ${INITIAL_LIVES} lives remaining`}
          className={`flex items-center gap-0.5 rounded-2xl border px-2.5 py-1.5 sm:gap-1 sm:px-3 ${
            isNight
              ? "border-rose-400/35 bg-rose-950/50"
              : "border-rose-200 bg-rose-50"
          }`}
        >
          {Array.from({ length: INITIAL_LIVES }, (_, index) => {
            const alive = index < state.lives;
            return (
              <motion.span
                key={index}
                animate={alive ? { scale: 1 } : { scale: 0.78, opacity: 0.3 }}
                transition={{ duration: 0.2 }}
                aria-hidden="true"
                className="text-[1.05rem] leading-none sm:text-[1.2rem]"
              >
                {alive ? "❤️" : "🖤"}
              </motion.span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? "Unmute sound" : "Mute sound"}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border text-[1rem] shadow-sm transition-colors sm:h-10 sm:w-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 ${
            isNight
              ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
              : "border-[#d6dad2] bg-white text-[#111314] hover:bg-[#f1f3ee]"
          }`}
        >
          <span aria-hidden="true">{isMuted ? "🔇" : "🔊"}</span>
        </button>

        <FullscreenToggle
          isSupported={isFullscreenSupported}
          isFullscreen={isFullscreen}
          onToggle={onToggleFullscreen}
          tone={isNight ? "dark" : "light"}
        />

        <button
          type="button"
          onClick={onTogglePause}
          aria-label={isPaused ? "Resume game" : "Pause game"}
          className={`inline-flex h-9 items-center justify-center rounded-full border px-3.5 text-[0.8rem] font-bold shadow-sm transition-colors sm:h-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 ${
            isNight
              ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
              : "border-[#d6dad2] bg-white text-[#111314] hover:bg-[#f1f3ee]"
          }`}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  );
}

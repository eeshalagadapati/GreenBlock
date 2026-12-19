"use client";

import { motion } from "framer-motion";
import type { GameState } from "@/types/waste-game";
import { INITIAL_LIVES } from "@/utils/waste-game";

interface HUDProps {
  state: GameState;
  onTogglePause: () => void;
}

export function HUD({ state, onTogglePause }: HUDProps) {
  const isPaused = state.status === "paused";
  const multiplier = Math.max(1, state.combo);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-black/[0.06] bg-white/80 px-3.5 py-2.5 backdrop-blur-sm sm:gap-3 sm:px-5 sm:py-3">
      {/* Score & Level */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 rounded-2xl bg-[#111314] px-3 py-1.5 text-white shadow-sm sm:px-3.5">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#d2ef63]">
            Score
          </span>
          <motion.span
            key={state.score}
            initial={{ scale: 1.25 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.18 }}
            className="text-[1rem] font-extrabold tabular-nums sm:text-[1.1rem]"
          >
            {state.score}
          </motion.span>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-900 sm:px-3.5">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-emerald-700">
            Lv
          </span>
          <span className="text-[1rem] font-extrabold tabular-nums sm:text-[1.05rem]">
            {state.level}
          </span>
        </div>

        {state.combo > 0 && (
          <motion.div
            key={state.combo}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[0.78rem] font-extrabold text-amber-900 shadow-sm"
          >
            <span aria-hidden="true">🔥</span>
            <span>x{multiplier}</span>
          </motion.div>
        )}
      </div>

      {/* Lives & Pause */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div
          aria-label={`${state.lives} of ${INITIAL_LIVES} lives remaining`}
          className="flex items-center gap-0.5 rounded-2xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 sm:gap-1 sm:px-3"
        >
          {Array.from({ length: INITIAL_LIVES }, (_, index) => {
            const alive = index < state.lives;
            return (
              <motion.span
                key={index}
                animate={alive ? { scale: 1 } : { scale: 0.78, opacity: 0.28 }}
                transition={{ duration: 0.2 }}
                aria-hidden="true"
                className="text-[1.05rem] leading-none sm:text-[1.2rem]"
              >
                {alive ? "❤️" : "🖤"}
              </motion.span>
            );
          })}
        </div>

        {/* TODO: Add sound mute toggle button here once audio is implemented. */}
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={isPaused ? "Resume game" : "Pause game"}
          className="inline-flex h-9 items-center justify-center rounded-full border border-[#d6dad2] bg-white px-3.5 text-[0.8rem] font-bold text-[#111314] shadow-sm transition-colors hover:bg-[#f1f3ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] focus-visible:ring-offset-2"
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  );
}

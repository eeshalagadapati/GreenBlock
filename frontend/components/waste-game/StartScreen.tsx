"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BIN_CONFIGS } from "@frontend/data/waste-items";

interface StartScreenProps {
  highScore: number;
  onStart: () => void;
}

export function StartScreen({ highScore, onStart }: StartScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key="start-screen"
      initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.96, y: -12 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center sm:px-8 sm:py-10"
    >
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
        className="mb-4 flex h-20 w-20 items-center justify-center rounded-[26px] border-2 border-white bg-white/85 text-4xl shadow-[0_14px_30px_-10px_rgba(22,101,52,0.3)]"
      >
        ♻️
      </motion.div>

      <h2 className="text-[1.75rem] font-extrabold tracking-[-0.03em] text-[#142014] sm:text-[2.25rem]">
        Waste Segregation Rush
      </h2>

      <p className="mt-2 max-w-[440px] text-[0.95rem] font-medium leading-relaxed text-[#2f4b34] sm:text-[1rem]">
        Drag each falling item into the right bin before it hits the bottom!
      </p>

      {/* Bin legend preview */}
      <div className="mt-6 grid w-full max-w-[540px] grid-cols-3 gap-2.5 sm:gap-3.5">
        {BIN_CONFIGS.map((bin) => {
          const cardStyle =
            bin.category === "wet"
              ? "bg-emerald-500 border-emerald-700 text-white"
              : bin.category === "dry"
                ? "bg-sky-500 border-sky-700 text-white"
                : "bg-rose-500 border-rose-700 text-white";

          return (
            <div
              key={bin.category}
              className={`rounded-2xl border-b-4 px-2 py-3 shadow-md sm:px-3 sm:py-3.5 ${cardStyle}`}
            >
              <div aria-hidden="true" className="text-2xl sm:text-3xl">
                {bin.icon}
              </div>
              <div className="mt-1 text-[0.78rem] font-bold leading-tight sm:text-[0.875rem]">
                {bin.shortLabel}
              </div>
              <div className="mt-0.5 hidden text-[0.7rem] font-medium text-white/95 sm:block">
                {bin.description}
              </div>
            </div>
          );
        })}
      </div>

      {/* TODO: Add difficulty selector (Easy / Normal / Rush) here. */}
      {highScore > 0 && (
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-4 py-1.5 text-[0.85rem] font-bold text-amber-900 shadow-sm">
          <span aria-hidden="true">🏆</span>
          <span>Best Score: {highScore}</span>
        </div>
      )}

      <motion.button
        type="button"
        whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        onClick={onStart}
        aria-label="Start Waste Segregation game"
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-9 py-3.5 text-[1.05rem] font-extrabold tracking-wide text-white shadow-[0_14px_28px_-10px_rgba(22,163,74,0.6)] transition-colors hover:bg-[#15803d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142014] focus-visible:ring-offset-2"
      >
        <span aria-hidden="true">▶</span>
        <span>Start Game</span>
      </motion.button>
    </motion.div>
  );
}

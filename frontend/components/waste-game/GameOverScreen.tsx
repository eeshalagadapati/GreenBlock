"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ParticleBurst } from "@frontend/components/waste-game/ParticleBurst";

interface GameOverScreenProps {
  score: number;
  highScore: number;
  level: number;
  onPlayAgain: () => void;
}

export function GameOverScreen({
  score,
  highScore,
  level,
  onPlayAgain,
}: GameOverScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const isNewBest = score > 0 && score >= highScore;
  const [displayScore, setDisplayScore] = useState(
    prefersReducedMotion ? score : 0,
  );

  useEffect(() => {
    if (prefersReducedMotion || score === 0) {
      return;
    }

    let rafId = 0;
    const durationMs = 750;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * eased));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(rafId);
  }, [score, prefersReducedMotion]);

  const visibleScore = prefersReducedMotion || score === 0 ? score : displayScore;

  return (
    <motion.div
      key="gameover-screen"
      initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.95, y: -10 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-10 text-center sm:px-8"
    >
      {isNewBest && (
        <ParticleBurst
          burstKey={score}
          variant="confetti"
          originX={0}
          originY={0}
          className="left-1/2! top-1/3!"
        />
      )}

      <motion.div
        initial={prefersReducedMotion ? false : { rotate: -12, scale: 0.7 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
        aria-hidden="true"
        className="mb-4 flex h-20 w-20 items-center justify-center rounded-[26px] border-2 border-white bg-white/90 text-4xl shadow-lg"
      >
        {isNewBest ? "🏆" : "🌍"}
      </motion.div>

      <h2 className="text-[1.8rem] font-extrabold tracking-[-0.03em] text-[#142014] sm:text-[2.2rem]">
        {isNewBest ? "New High Score!" : "Game Over"}
      </h2>

      <p className="mt-1.5 text-[0.95rem] font-medium text-[#2f4b34]">
        Reached Level {level}. Ready for another round?
      </p>

      <div className="mt-6 grid w-full max-w-[360px] grid-cols-2 gap-3">
        <div className="rounded-[22px] border-b-4 border-emerald-200 bg-white px-4 py-4 shadow-sm">
          <div className="text-[0.72rem] font-bold uppercase tracking-wider text-[#5a605d]">
            Final Score
          </div>
          <div className="mt-1 text-[2rem] font-extrabold leading-none tabular-nums text-[#111314]">
            {visibleScore}
          </div>
        </div>

        <div className="rounded-[22px] border-b-4 border-amber-300 bg-amber-50 px-4 py-4 shadow-sm">
          <div className="text-[0.72rem] font-bold uppercase tracking-wider text-amber-800">
            High Score
          </div>
          <div className="mt-1 text-[2rem] font-extrabold leading-none tabular-nums text-amber-900">
            {highScore}
          </div>
        </div>
      </div>

      <motion.button
        type="button"
        whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        onClick={onPlayAgain}
        aria-label="Play Waste Segregation again"
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-9 py-3.5 text-[1.02rem] font-extrabold text-white shadow-[0_14px_28px_-10px_rgba(22,163,74,0.6)] transition-colors hover:bg-[#15803d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142014] focus-visible:ring-offset-2"
      >
        <span aria-hidden="true">↻</span>
        <span>Play Again</span>
      </motion.button>
    </motion.div>
  );
}

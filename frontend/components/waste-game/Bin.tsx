"use client";

import { useEffect } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import type { BinConfig, BinPulse } from "@shared/types/waste-game";

interface BinProps {
  config: BinConfig;
  isHovered: boolean;
  pulse: BinPulse | null;
  registerRef: (node: HTMLDivElement | null) => void;
}

const BIN_STYLE_MAP: Record<
  BinConfig["category"],
  {
    surface: string;
    rim: string;
    glowColor: string;
    mouthBg: string;
    textMuted: string;
  }
> = {
  wet: {
    surface: "bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-800",
    rim: "bg-emerald-700",
    glowColor: "bg-lime-300/60",
    mouthBg: "bg-emerald-950/70",
    textMuted: "text-emerald-50/95",
  },
  dry: {
    surface: "bg-gradient-to-b from-sky-400 to-blue-600 border-blue-800",
    rim: "bg-blue-700",
    glowColor: "bg-sky-300/65",
    mouthBg: "bg-blue-950/70",
    textMuted: "text-sky-50/95",
  },
  hazardous: {
    surface: "bg-gradient-to-b from-rose-400 to-red-600 border-red-800",
    rim: "bg-red-700",
    glowColor: "bg-amber-300/65",
    mouthBg: "bg-red-950/70",
    textMuted: "text-rose-50/95",
  },
};

export function Bin({ config, isHovered, pulse, registerRef }: BinProps) {
  const styles = BIN_STYLE_MAP[config.category];
  const prefersReducedMotion = useReducedMotion();
  const bodyControls = useAnimationControls();
  const lidControls = useAnimationControls();
  const glowControls = useAnimationControls();

  const isTargetPulse = pulse?.category === config.category;

  useEffect(() => {
    if (!isTargetPulse || !pulse) {
      return;
    }

    if (pulse.kind === "correct") {
      if (prefersReducedMotion) {
        void glowControls.start({
          opacity: [0, 0.7, 0],
          transition: { duration: 0.35 },
        });
        return;
      }

      void bodyControls.start({
        scale: [1, 1.14, 0.98, 1.04, 1],
        y: [0, -6, 2, 0],
        transition: { duration: 0.42, ease: "easeOut" },
      });
      void lidControls.start({
        rotate: [0, -28, 0, -14, 0],
        y: [0, -10, 2, -4, 0],
        transition: { duration: 0.42, ease: "easeInOut" },
      });
      void glowControls.start({
        opacity: [0, 0.9, 0],
        scale: [0.95, 1.08, 1.12],
        transition: { duration: 0.45, ease: "easeOut" },
      });
    } else {
      if (prefersReducedMotion) return;

      void bodyControls.start({
        rotate: [0, -5, 5, -4, 4, 0],
        x: [0, -6, 6, -4, 4, 0],
        scale: [1, 0.96, 1],
        transition: { duration: 0.38, ease: "easeInOut" },
      });
    }
  }, [isTargetPulse, pulse, prefersReducedMotion, bodyControls, lidControls, glowControls]);

  useEffect(() => {
    if (isTargetPulse) return;

    void bodyControls.start({
      scale: isHovered && !prefersReducedMotion ? 1.07 : 1,
      y: isHovered && !prefersReducedMotion ? -6 : 0,
      x: 0,
      rotate: 0,
      transition: { duration: 0.16 },
    });

    void lidControls.start({
      rotate: isHovered && !prefersReducedMotion ? -14 : 0,
      y: isHovered && !prefersReducedMotion ? -5 : 0,
      transition: { duration: 0.16 },
    });

    void glowControls.start({
      opacity: isHovered ? 0.65 : 0,
      scale: isHovered ? 1.04 : 0.96,
      transition: { duration: 0.16 },
    });
  }, [isHovered, isTargetPulse, prefersReducedMotion, bodyControls, lidControls, glowControls]);

  return (
    <div className="relative">
      {/* Opacity/transform-only glow layer (60fps friendly) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={glowControls}
        className={`pointer-events-none absolute -inset-1.5 rounded-[26px] blur-md sm:rounded-[30px] ${styles.glowColor}`}
      />

      <motion.div
        ref={registerRef}
        role="region"
        aria-label={`${config.label} bin: ${config.description}`}
        animate={bodyControls}
        data-bin-category={config.category}
        className={`relative flex flex-col items-center justify-end rounded-[22px] border-b-[6px] px-2 pb-3 pt-5 text-center text-white shadow-[0_12px_24px_-12px_rgba(15,23,42,0.45)] sm:rounded-[26px] sm:px-3 sm:pb-4 sm:pt-6 ${styles.surface}`}
      >
        {/* Inner bin mouth cavity revealed when lid chomps open */}
        <div
          aria-hidden="true"
          className={`absolute left-3 right-3 top-2.5 h-3 rounded-full sm:left-4 sm:right-4 sm:h-3.5 ${styles.mouthBg}`}
        />

        {/* Animated chomping lid */}
        <motion.div
          aria-hidden="true"
          animate={lidControls}
          style={{ transformOrigin: "left center" }}
          className={`absolute left-2 right-2 top-2 h-3 rounded-full border-b-2 border-black/25 shadow-sm sm:left-3 sm:right-3 sm:h-3.5 ${styles.rim}`}
        />

        <span
          aria-hidden="true"
          className="mt-2 text-[1.75rem] leading-none drop-shadow-sm sm:mt-2.5 sm:text-[2.25rem]"
        >
          {config.icon}
        </span>

        <span className="mt-1.5 text-[0.76rem] font-extrabold leading-tight tracking-[-0.01em] sm:text-[0.95rem]">
          <span className="sm:hidden">{config.shortLabel}</span>
          <span className="hidden sm:inline">{config.label}</span>
        </span>

        <span
          className={`mt-0.5 hidden text-[0.7rem] font-medium md:block ${styles.textMuted}`}
        >
          {config.description}
        </span>
      </motion.div>
    </div>
  );
}

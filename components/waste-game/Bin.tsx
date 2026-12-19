"use client";

import { useEffect } from "react";
import { motion, useAnimationControls } from "framer-motion";
import type { BinConfig, BinPulse } from "@/types/waste-game";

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
    hoverRing: string;
    textMuted: string;
  }
> = {
  wet: {
    surface: "bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-800",
    rim: "bg-emerald-700/90",
    hoverRing: "ring-4 ring-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.55)]",
    textMuted: "text-emerald-50/90",
  },
  dry: {
    surface: "bg-gradient-to-b from-sky-400 to-blue-600 border-blue-800",
    rim: "bg-blue-700/90",
    hoverRing: "ring-4 ring-sky-300 shadow-[0_0_28px_rgba(59,130,246,0.55)]",
    textMuted: "text-sky-50/90",
  },
  hazardous: {
    surface: "bg-gradient-to-b from-rose-400 to-red-600 border-red-800",
    rim: "bg-red-700/90",
    hoverRing: "ring-4 ring-rose-300 shadow-[0_0_28px_rgba(244,63,94,0.55)]",
    textMuted: "text-rose-50/90",
  },
};

export function Bin({ config, isHovered, pulse, registerRef }: BinProps) {
  const styles = BIN_STYLE_MAP[config.category];
  const isCorrectPulse = pulse?.category === config.category && pulse.kind === "correct";
  const controls = useAnimationControls();

  useEffect(() => {
    if (!pulse || pulse.category !== config.category) {
      return;
    }

    if (pulse.kind === "correct") {
      void controls.start({
        scale: [1, 1.12, 1],
        boxShadow: [
          "0 12px 24px -12px rgba(15,23,42,0.45)",
          "0 0 34px 6px rgba(132, 204, 22, 0.85)",
          "0 12px 24px -12px rgba(15,23,42,0.45)",
        ],
        transition: { duration: 0.38 },
      });
    } else {
      void controls.start({
        x: [0, -8, 8, -5, 5, 0],
        scale: [1, 0.96, 1],
        transition: { duration: 0.36 },
      });
    }
  }, [pulse, config.category, controls]);

  useEffect(() => {
    if (pulse?.category === config.category) {
      return;
    }

    void controls.start({
      scale: isHovered ? 1.07 : 1,
      y: isHovered ? -6 : 0,
      x: 0,
      transition: { duration: 0.16 },
    });
  }, [isHovered, pulse, config.category, controls]);

  return (
    <motion.div
      ref={registerRef}
      animate={controls}
      data-bin-category={config.category}
      className={`relative flex flex-col items-center justify-end rounded-[22px] border-b-[6px] px-2 pb-3 pt-4 text-center text-white shadow-[0_12px_24px_-12px_rgba(15,23,42,0.45)] transition-shadow sm:rounded-[26px] sm:px-3 sm:pb-4 sm:pt-5 ${styles.surface} ${
        isHovered ? styles.hoverRing : ""
      } ${isCorrectPulse ? "ring-4 ring-lime-300" : ""}`}
    >
      {/* Bin lid / rim strip */}
      <div
        aria-hidden="true"
        className={`absolute left-2 right-2 top-2 h-2.5 rounded-full sm:left-3 sm:right-3 sm:h-3 ${styles.rim}`}
      />

      <span
        aria-hidden="true"
        className="mt-1.5 text-[1.75rem] leading-none drop-shadow-sm sm:mt-2 sm:text-[2.25rem]"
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
  );
}

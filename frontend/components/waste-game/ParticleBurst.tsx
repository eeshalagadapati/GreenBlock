"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ParticleVariant } from "@shared/types/waste-game";

interface ParticleBurstProps {
  burstKey: number;
  variant: ParticleVariant;
  originX: number;
  originY: number;
  className?: string;
}

interface ParticleSpec {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
  duration: number;
  delay: number;
  glyph: string;
  colorClass: string;
  shape: "leaf" | "sparkle" | "spark" | "confetti" | "smoke";
}

function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return raw - Math.floor(raw);
}

function buildParticles(
  burstKey: number,
  variant: ParticleVariant,
): ParticleSpec[] {
  const count =
    variant === "confetti" ? 26 : variant === "smoke" ? 7 : 14;

  const palette: Record<ParticleVariant, { glyphs: string[]; colors: string[] }> = {
    wet: {
      glyphs: ["🍃", "🌿", ""],
      colors: ["bg-emerald-400", "bg-lime-400", "bg-green-500"],
    },
    dry: {
      glyphs: ["✨", "✦", ""],
      colors: ["bg-sky-300", "bg-cyan-200", "bg-white"],
    },
    hazardous: {
      glyphs: ["⚡", "✦", ""],
      colors: ["bg-amber-300", "bg-yellow-300", "bg-rose-400"],
    },
    confetti: {
      glyphs: [""],
      colors: [
        "bg-[#d2ef63]",
        "bg-emerald-400",
        "bg-sky-400",
        "bg-amber-400",
        "bg-rose-400",
        "bg-violet-400",
      ],
    },
    smoke: {
      glyphs: [""],
      colors: ["bg-slate-300/80", "bg-slate-400/65", "bg-gray-200/80"],
    },
  };

  const { glyphs, colors } = palette[variant];

  return Array.from({ length: count }, (_, index) => {
    const seedBase = burstKey * 97 + index * 31;
    const angle =
      variant === "smoke"
        ? -Math.PI * 0.15 - seededUnit(seedBase + 1) * Math.PI * 0.7
        : variant === "confetti"
          ? (index / count) * Math.PI * 2 + (seededUnit(seedBase + 1) - 0.5) * 0.5
          : -Math.PI * 0.12 - seededUnit(seedBase + 1) * Math.PI * 0.76;

    const distance =
      variant === "smoke"
        ? 18 + seededUnit(seedBase + 2) * 32
        : variant === "confetti"
          ? 70 + seededUnit(seedBase + 2) * 140
          : 55 + seededUnit(seedBase + 2) * 85;

    const dx = Math.cos(angle) * distance;
    const dy =
      variant === "smoke"
        ? -22 - seededUnit(seedBase + 3) * 30
        : variant === "confetti"
          ? Math.sin(angle) * distance * 0.8 + 45
          : Math.sin(angle) * distance - 16;

    return {
      id: index,
      dx,
      dy,
      rotate: (seededUnit(seedBase + 4) - 0.5) * 360,
      scale:
        variant === "smoke"
          ? 1.2 + seededUnit(seedBase + 5) * 0.8
          : 0.7 + seededUnit(seedBase + 5) * 0.55,
      duration:
        variant === "confetti"
          ? 0.95 + seededUnit(seedBase + 6) * 0.45
          : variant === "smoke"
            ? 0.55 + seededUnit(seedBase + 6) * 0.2
            : 0.62 + seededUnit(seedBase + 6) * 0.25,
      delay: seededUnit(seedBase + 7) * (variant === "confetti" ? 0.12 : 0.05),
      glyph: glyphs[index % glyphs.length],
      colorClass: colors[index % colors.length],
      shape:
        variant === "wet"
          ? "leaf"
          : variant === "dry"
            ? "sparkle"
            : variant === "hazardous"
              ? "spark"
              : variant === "confetti"
                ? "confetti"
                : "smoke",
    };
  });
}

export function ParticleBurst({
  burstKey,
  variant,
  originX,
  originY,
  className = "",
}: ParticleBurstProps) {
  const prefersReducedMotion = useReducedMotion();

  const particles = useMemo(
    () => (prefersReducedMotion ? [] : buildParticles(burstKey, variant)),
    [burstKey, variant, prefersReducedMotion],
  );

  if (prefersReducedMotion || particles.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 ${className}`}
      style={{ left: `${originX}px`, top: `${originY}px` }}
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [1, 1, 0],
            x: particle.dx,
            y: particle.dy,
            scale:
              particle.shape === "smoke"
                ? [0.5, particle.scale, particle.scale * 1.25]
                : [0.5, particle.scale, 0.2],
            rotate: particle.rotate,
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: "easeOut",
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
        >
          {particle.glyph ? (
            <span className="block text-[1.05rem] leading-none drop-shadow-sm">
              {particle.glyph}
            </span>
          ) : particle.shape === "smoke" ? (
            <span
              className={`block h-4 w-4 rounded-full blur-[2px] ${particle.colorClass}`}
            />
          ) : particle.shape === "confetti" ? (
            <span
              className={`block h-2.5 w-1.5 rounded-[2px] ${particle.colorClass}`}
            />
          ) : particle.shape === "spark" ? (
            <span
              className={`block h-3 w-1 rounded-full ${particle.colorClass}`}
            />
          ) : particle.shape === "leaf" ? (
            <span
              className={`block h-2.5 w-3.5 rounded-full rounded-tr-none ${particle.colorClass}`}
            />
          ) : (
            <span
              className={`block h-2.5 w-2.5 rotate-45 rounded-[2px] ${particle.colorClass}`}
            />
          )}
        </motion.span>
      ))}
    </div>
  );
}

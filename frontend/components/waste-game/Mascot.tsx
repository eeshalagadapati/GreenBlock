"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { MascotMood, MascotSpeech, TimeTheme } from "@shared/types/waste-game";

interface MascotProps {
  mood: MascotMood;
  speech: MascotSpeech | null;
  theme: TimeTheme;
}

export function Mascot({ mood, speech, theme }: MascotProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtle idle eye blink cycle.
  useEffect(() => {
    if (prefersReducedMotion || mood !== "idle") {
      return;
    }

    let timeoutId = 0;
    const scheduleBlink = () => {
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        timeoutId = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, 2800 + Math.random() * 1400);
    };

    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [mood, prefersReducedMotion]);

  const showClosedEyes = isBlinking && mood === "idle";
  const isNight = theme === "night";

  const bodyAnimation = prefersReducedMotion
    ? { y: 0, rotate: 0, scale: 1 }
    : mood === "celebrating"
      ? { y: [0, -14, 0, -10, 0], rotate: [0, -10, 10, -6, 0], scale: [1, 1.12, 1] }
      : mood === "excited"
        ? { y: [0, -8, 0], rotate: [-4, 4, -4], scale: 1.05 }
        : mood === "happy"
          ? { y: [0, -10, 0], scale: [1, 1.1, 1], rotate: 0 }
          : mood === "sad"
            ? { y: [0, 3, 0], rotate: [0, -7, 5, -4, 0], scale: 0.96 }
            : { y: [0, -4, 0], rotate: 0, scale: 1 };

  const bodyTransition =
    mood === "excited"
      ? { duration: 0.55, repeat: Infinity, ease: "easeInOut" as const }
      : mood === "idle"
        ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" as const }
        : { duration: 0.48, ease: "easeOut" as const };

  return (
    <div className="pointer-events-none flex items-end gap-2 sm:gap-2.5">
      {/* Leaf Hero SVG Character */}
      <motion.div
        animate={bodyAnimation}
        transition={bodyTransition}
        aria-hidden="true"
        className="relative h-14 w-14 shrink-0 sm:h-16 sm:w-16"
      >
        <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-md">
          {/* Tiny ground shadow */}
          <ellipse cx="40" cy="73" rx="18" ry="4" fill="rgba(0,0,0,0.16)" />

          {/* Arms */}
          <path
            d={
              mood === "celebrating" || mood === "happy" || mood === "excited"
                ? "M20 44 Q10 34 14 24"
                : mood === "sad"
                  ? "M20 48 Q12 56 16 62"
                  : "M20 46 Q11 48 13 54"
            }
            fill="none"
            stroke="#1f4e22"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d={
              mood === "celebrating" || mood === "happy" || mood === "excited"
                ? "M60 44 Q70 34 66 24"
                : mood === "sad"
                  ? "M60 48 Q68 56 64 62"
                  : "M60 46 Q69 48 67 54"
            }
            fill="none"
            stroke="#1f4e22"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Stem sprout */}
          <path
            d="M40 16 Q42 7 50 7"
            fill="none"
            stroke="#1f4e22"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M46 9 C52 2, 60 5, 57 12 C51 15, 46 13, 46 9 Z"
            fill="#d2ef63"
            stroke="#1f4e22"
            strokeWidth="2.5"
          />

          {/* Leaf body */}
          <path
            d="M40 14 C60 14 66 30 64 46 C62 60 52 67 40 67 C28 67 18 60 16 46 C14 30 20 14 40 14 Z"
            fill={mood === "sad" ? "#7ea858" : "#84cc16"}
            stroke="#1f4e22"
            strokeWidth="3.5"
          />
          {/* Subtle leaf highlight */}
          <path
            d="M27 25 Q24 34 25 44"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Rosy cheeks */}
          <circle cx="26" cy="46" r="4.2" fill="rgba(244,63,94,0.32)" />
          <circle cx="54" cy="46" r="4.2" fill="rgba(244,63,94,0.32)" />

          {/* Eyes */}
          {showClosedEyes ? (
            <>
              <path
                d="M28 38 Q32 40 36 38"
                fill="none"
                stroke="#111314"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M44 38 Q48 40 52 38"
                fill="none"
                stroke="#111314"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          ) : mood === "happy" || mood === "celebrating" ? (
            <>
              <path
                d="M28 40 Q32 34 36 40"
                fill="none"
                stroke="#111314"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M44 40 Q48 34 52 40"
                fill="none"
                stroke="#111314"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          ) : mood === "excited" ? (
            <>
              <circle cx="32" cy="38" r="4.2" fill="#111314" />
              <circle cx="48" cy="38" r="4.2" fill="#111314" />
              <circle cx="33.3" cy="36.6" r="1.6" fill="#fef08a" />
              <circle cx="49.3" cy="36.6" r="1.6" fill="#fef08a" />
            </>
          ) : (
            <>
              <circle cx="32" cy="38" r="3.6" fill="#111314" />
              <circle cx="48" cy="38" r="3.6" fill="#111314" />
              <circle cx="33.2" cy="36.8" r="1.2" fill="#ffffff" />
              <circle cx="49.2" cy="36.8" r="1.2" fill="#ffffff" />
            </>
          )}

          {/* Tiny sweat drop when sad */}
          {mood === "sad" && (
            <path
              d="M57 26 Q62 32 57 35 Q52 32 57 26 Z"
              fill="#38bdf8"
            />
          )}

          {/* Mouth */}
          {mood === "happy" || mood === "celebrating" || mood === "excited" ? (
            <path
              d="M32 47 Q40 57 48 47 Z"
              fill="#111314"
              stroke="#111314"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : mood === "sad" ? (
            <path
              d="M33 54 Q40 46 47 54"
              fill="none"
              stroke="#111314"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M34 48 Q40 53 46 48"
              fill="none"
              stroke="#111314"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
        </svg>
      </motion.div>

      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        {speech && (
          <motion.div
            key={speech.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, scale: 0.85, x: -8 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -6 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            className={`relative max-w-[215px] rounded-2xl border px-3 py-2 shadow-lg sm:max-w-[300px] sm:px-3.5 sm:py-2.5 ${
              speech.kind === "tip"
                ? "border-rose-300 bg-rose-600 text-white"
                : speech.kind === "level"
                  ? "border-amber-300 bg-amber-400 text-[#111314]"
                  : isNight
                    ? "border-white/25 bg-[#1e293b]/95 text-white"
                    : "border-emerald-200 bg-white/95 text-[#111314]"
            }`}
          >
            {/* Speech bubble tail */}
            <span
              aria-hidden="true"
              className={`absolute -left-1.5 bottom-3 h-3 w-3 rotate-45 border-b border-l ${
                speech.kind === "tip"
                  ? "border-rose-300 bg-rose-600"
                  : speech.kind === "level"
                    ? "border-amber-300 bg-amber-400"
                    : isNight
                      ? "border-white/25 bg-[#1e293b]/95"
                      : "border-emerald-200 bg-white/95"
              }`}
            />
            <div className="relative text-[0.78rem] font-extrabold leading-tight sm:text-[0.84rem]">
              {speech.title}
            </div>
            {speech.detail && (
              <div
                className={`relative mt-0.5 text-[0.72rem] font-medium leading-snug sm:text-[0.76rem] ${
                  speech.kind === "tip"
                    ? "text-white/95"
                    : isNight && speech.kind === "reaction"
                      ? "text-slate-200"
                      : "text-[#354038]"
                }`}
              >
                {speech.detail}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

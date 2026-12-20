"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";
import { Bin } from "@frontend/components/waste-game/Bin";
import { FallingItem } from "@frontend/components/waste-game/FallingItem";
import { Mascot } from "@frontend/components/waste-game/Mascot";
import { ParticleBurst } from "@frontend/components/waste-game/ParticleBurst";
import { BIN_CONFIGS } from "@frontend/data/waste-items";
import type {
  ActiveFallingItem,
  BinPulse,
  BinRectMap,
  MascotMood,
  MascotSpeech,
  ParticleBurstEvent,
  ScorePopupEvent,
  ShatterEvent,
  TimeTheme,
  ViewportPoint,
  WasteCategory,
} from "@shared/types/waste-game";
import { findHitBin } from "@frontend/utils/waste-game";

interface GameBoardProps {
  activeItem: ActiveFallingItem | null;
  itemY: number;
  isPaused: boolean;
  countdownLabel: string | null;
  theme: TimeTheme;
  shakeKey: number;
  flashKey: number;
  binPulse: BinPulse | null;
  particleBurst: ParticleBurstEvent | null;
  scorePopup: ScorePopupEvent | null;
  shatterEvent: ShatterEvent | null;
  levelBanner: number | null;
  levelConfettiKey: number;
  mascotMood: MascotMood;
  mascotSpeech: MascotSpeech | null;
  onBoardHeightChange: (height: number) => void;
  onDragStateChange: (dragging: boolean) => void;
  onDropInBin: (category: WasteCategory, binCenter: ViewportPoint) => void;
  onResume: () => void;
}

const SHATTER_VECTORS: readonly { dx: number; dy: number; rot: number }[] = [
  { dx: -72, dy: -55, rot: -140 },
  { dx: 68, dy: -48, rot: 125 },
  { dx: -90, dy: 12, rot: -200 },
  { dx: 88, dy: 18, rot: 180 },
  { dx: -54, dy: 64, rot: -110 },
  { dx: 58, dy: 60, rot: 150 },
  { dx: -16, dy: -75, rot: 95 },
  { dx: 18, dy: 78, rot: -175 },
];

const STARS: readonly { left: string; top: string; size: number; delay: number }[] = [
  { left: "12%", top: "14%", size: 3, delay: 0 },
  { left: "28%", top: "24%", size: 2, delay: 0.7 },
  { left: "44%", top: "10%", size: 3, delay: 1.2 },
  { left: "66%", top: "18%", size: 2, delay: 0.4 },
  { left: "82%", top: "12%", size: 3, delay: 1.6 },
  { left: "90%", top: "30%", size: 2, delay: 0.9 },
  { left: "18%", top: "38%", size: 2, delay: 1.9 },
  { left: "74%", top: "36%", size: 2, delay: 0.2 },
];

export function GameBoard({
  activeItem,
  itemY,
  isPaused,
  countdownLabel,
  theme,
  shakeKey,
  flashKey,
  binPulse,
  particleBurst,
  scorePopup,
  shatterEvent,
  levelBanner,
  levelConfettiKey,
  mascotMood,
  mascotSpeech,
  onBoardHeightChange,
  onDragStateChange,
  onDropInBin,
  onResume,
}: GameBoardProps) {
  const prefersReducedMotion = useReducedMotion();
  const boardRef = useRef<HTMLDivElement | null>(null);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const binRefs = useRef<Partial<Record<WasteCategory, HTMLDivElement | null>>>(
    {},
  );
  const [hoveredBin, setHoveredBin] = useState<WasteCategory | null>(null);

  const shakeControls = useAnimationControls();
  const flashControls = useAnimationControls();

  useEffect(() => {
    if (shakeKey > 0 && !prefersReducedMotion) {
      void shakeControls.start({
        x: [0, -11, 11, -8, 8, -4, 4, 0],
        transition: { duration: 0.36 },
      });
    }
  }, [shakeKey, prefersReducedMotion, shakeControls]);

  useEffect(() => {
    if (flashKey > 0) {
      void flashControls.start({
        opacity: [0, 0.55, 0],
        transition: { duration: 0.38, ease: "easeOut" },
      });
    }
  }, [flashKey, flashControls]);

  useEffect(() => {
    const node = dropZoneRef.current;
    if (!node) return;

    const updateHeight = () => {
      onBoardHeightChange(node.getBoundingClientRect().height);
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [onBoardHeightChange]);

  const measureBinRects = useCallback((): BinRectMap => {
    const rects: BinRectMap = {};

    for (const { category } of BIN_CONFIGS) {
      const node = binRefs.current[category];
      if (node) {
        rects[category] = node.getBoundingClientRect();
      }
    }

    return rects;
  }, []);

  const getRelativeBinCenter = useCallback((category: WasteCategory): ViewportPoint => {
    const boardNode = boardRef.current;
    const binNode = binRefs.current[category];

    if (!boardNode || !binNode) {
      return { x: 240, y: 360 };
    }

    const boardRect = boardNode.getBoundingClientRect();
    const binRect = binNode.getBoundingClientRect();

    return {
      x: binRect.left - boardRect.left + binRect.width / 2,
      y: binRect.top - boardRect.top + 18,
    };
  }, []);

  const handleDragStart = () => {
    onDragStateChange(true);
  };

  const handleDragMove = (point: ViewportPoint) => {
    const hit = findHitBin(point, measureBinRects());
    setHoveredBin((prev) => (prev === hit ? prev : hit));
  };

  const handleDragEnd = (point: ViewportPoint) => {
    const hit = findHitBin(point, measureBinRects());
    setHoveredBin(null);
    onDragStateChange(false);

    if (hit) {
      onDropInBin(hit, getRelativeBinCenter(hit));
    }
  };

  const isNight = theme === "night";

  return (
    <motion.div
      ref={boardRef}
      animate={shakeControls}
      className="relative flex flex-1 flex-col justify-between overflow-hidden px-3 pb-4 pt-3 sm:px-5 sm:pb-5"
    >
      {/* Parallax decorative scenery (clouds/leaves/stars) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {isNight ? (
          STARS.map((star, index) => (
            <motion.span
              key={index}
              animate={
                prefersReducedMotion ? { opacity: 0.7 } : { opacity: [0.25, 0.95, 0.25] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 2.6, delay: star.delay, repeat: Infinity }
              }
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
              }}
              className="absolute rounded-full bg-yellow-100"
            />
          ))
        ) : (
          <>
            <motion.div
              animate={
                prefersReducedMotion ? undefined : { x: [-12, 22, -12] }
              }
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute left-6 top-8 h-8 w-24 rounded-full blur-[1px] ${
                theme === "sunset" ? "bg-amber-100/55" : "bg-white/75"
              }`}
            />
            <motion.div
              animate={
                prefersReducedMotion ? undefined : { x: [14, -20, 14] }
              }
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute right-8 top-14 h-7 w-20 rounded-full blur-[1px] ${
                theme === "sunset" ? "bg-rose-100/45" : "bg-white/65"
              }`}
            />
          </>
        )}

        {/* Floating background eco leaves */}
        {!prefersReducedMotion && (
          <>
            <motion.span
              animate={{ y: [0, 18, 0], x: [0, 12, 0], rotate: [0, 16, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-[10%] top-[36%] text-lg opacity-25"
            >
              🍃
            </motion.span>
            <motion.span
              animate={{ y: [0, -16, 0], x: [0, -10, 0], rotate: [0, -18, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-[12%] top-[44%] text-lg opacity-25"
            >
              🌿
            </motion.span>
          </>
        )}
      </div>

      {/* Wrong-drop red flash vignette (opacity only) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={flashControls}
        className="pointer-events-none absolute inset-0 z-30 rounded-[24px] bg-[radial-gradient(circle_at_center,transparent_40%,rgba(225,29,72,0.55)_100%)]"
      />

      {/* Particle burst from bin */}
      {particleBurst && (
        <ParticleBurst
          key={particleBurst.id}
          burstKey={particleBurst.id}
          variant={particleBurst.variant}
          originX={particleBurst.originX}
          originY={particleBurst.originY}
        />
      )}

      {/* Level-up confetti from top center */}
      {levelConfettiKey > 0 && (
        <ParticleBurst
          key={`confetti-${levelConfettiKey}`}
          burstKey={levelConfettiKey}
          variant="confetti"
          originX={260}
          originY={90}
          className="left-1/2!"
        />
      )}

      {/* Floating score popup */}
      <AnimatePresence>
        {scorePopup && (
          <motion.div
            key={scorePopup.id}
            aria-hidden="true"
            initial={{ opacity: 1, y: 0, scale: 0.7 }}
            animate={{ opacity: [1, 1, 0], y: -68, scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            style={{
              left: `${scorePopup.originX}px`,
              top: `${scorePopup.originY}px`,
            }}
            className="pointer-events-none absolute z-40 -translate-x-1/2 text-center will-change-transform"
          >
            <div className="whitespace-nowrap text-[1.15rem] font-extrabold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:text-[1.3rem]">
              {scorePopup.text}
            </div>
            {scorePopup.subtext && (
              <div className="whitespace-nowrap text-[0.75rem] font-bold text-[#d2ef63] drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                {scorePopup.subtext}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wrong-drop shatter fragments */}
      <AnimatePresence>
        {shatterEvent && !prefersReducedMotion && (
          <div
            key={shatterEvent.id}
            aria-hidden="true"
            style={{
              left: `${shatterEvent.originX}px`,
              top: `${shatterEvent.originY}px`,
            }}
            className="pointer-events-none absolute z-30"
          >
            {SHATTER_VECTORS.map((vec, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                animate={{
                  opacity: [1, 0.9, 0],
                  x: vec.dx,
                  y: vec.dy,
                  scale: [1, 0.8, 0.2],
                  rotate: vec.rot,
                }}
                transition={{ duration: 0.52, ease: "easeOut" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-xl will-change-transform"
              >
                {index % 2 === 0 ? shatterEvent.emoji : "💥"}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Level-up banner */}
      <AnimatePresence>
        {levelBanner !== null && (
          <motion.div
            key={`level-${levelBanner}`}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -40, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -32, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
            className="pointer-events-none absolute inset-x-0 top-4 z-40 flex justify-center px-4"
          >
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-amber-200 bg-gradient-to-r from-[#111314] via-emerald-900 to-[#111314] px-6 py-2 text-[1.15rem] font-extrabold tracking-wide text-[#d2ef63] shadow-xl sm:text-[1.35rem]">
              <span aria-hidden="true">🎉</span>
              <span>LEVEL {levelBanner}!</span>
              <span aria-hidden="true">🎉</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Falling lane */}
      <div
        ref={dropZoneRef}
        className="relative min-h-[300px] flex-1 overflow-visible sm:min-h-[350px]"
      >
        {/* Subtle vertical guide track */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-16 left-1/2 top-2 w-[2px] -translate-x-1/2 rounded-full ${
            isNight
              ? "bg-gradient-to-b from-white/15 via-emerald-300/20 to-transparent"
              : "bg-gradient-to-b from-emerald-700/12 via-emerald-700/18 to-transparent"
          }`}
        />

        {/* Active draggable waste item */}
        <AnimatePresence>
          {activeItem && (
            <FallingItem
              key={activeItem.instanceId}
              activeItem={activeItem}
              y={itemY}
              isPaused={isPaused || countdownLabel !== null}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
            />
          )}
        </AnimatePresence>

        {/* Animated Eco Mascot with Speech Bubble (never blocks bins) */}
        <div className="pointer-events-none absolute bottom-2 left-0 z-25 sm:bottom-3">
          <Mascot mood={mascotMood} speech={mascotSpeech} theme={theme} />
        </div>

        {/* 3-2-1-GO Countdown Overlay */}
        <AnimatePresence mode="wait">
          {countdownLabel !== null && (
            <motion.div
              key={countdownLabel}
              initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.45 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.35 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              aria-live="assertive"
              className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
            >
              <span className="rounded-3xl bg-[#111314]/85 px-8 py-4 text-[3rem] font-black tracking-tight text-[#d2ef63] shadow-2xl sm:text-[4rem]">
                {countdownLabel}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pause overlay */}
        <AnimatePresence>
          {isPaused && countdownLabel === null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 flex flex-col items-center justify-center rounded-3xl bg-white/75 backdrop-blur-[3px]"
            >
              <div className="text-[1.45rem] font-extrabold text-[#111314]">
                Paused
              </div>
              <button
                type="button"
                onClick={onResume}
                aria-label="Resume game"
                className="mt-4 inline-flex items-center justify-center rounded-full border-b-4 border-[#052e16] bg-[#16a34a] px-7 py-2.5 text-[0.95rem] font-extrabold text-white shadow-md transition-colors hover:bg-[#15803d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111314] focus-visible:ring-offset-2"
              >
                Resume
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom bins row */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5 pt-2 sm:gap-4 sm:pt-3">
        {BIN_CONFIGS.map((bin) => (
          <Bin
            key={bin.category}
            config={bin}
            isHovered={hoveredBin === bin.category}
            pulse={binPulse}
            registerRef={(node) => {
              binRefs.current[bin.category] = node;
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

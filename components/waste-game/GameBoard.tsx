"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { Bin } from "@/components/waste-game/Bin";
import { FallingItem } from "@/components/waste-game/FallingItem";
import { BIN_CONFIGS } from "@/data/waste-items";
import type {
  ActiveFallingItem,
  BinPulse,
  BinRectMap,
  ToastFeedback,
  ViewportPoint,
  WasteCategory,
} from "@/types/waste-game";
import { findHitBin } from "@/utils/waste-game";

interface GameBoardProps {
  activeItem: ActiveFallingItem | null;
  itemY: number;
  isPaused: boolean;
  shakeKey: number;
  binPulse: BinPulse | null;
  toast: ToastFeedback | null;
  onBoardHeightChange: (height: number) => void;
  onDragStateChange: (dragging: boolean) => void;
  onDropInBin: (category: WasteCategory) => void;
  onResume: () => void;
}

export function GameBoard({
  activeItem,
  itemY,
  isPaused,
  shakeKey,
  binPulse,
  toast,
  onBoardHeightChange,
  onDragStateChange,
  onDropInBin,
  onResume,
}: GameBoardProps) {
  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const binRefs = useRef<Partial<Record<WasteCategory, HTMLDivElement | null>>>(
    {},
  );
  const [hoveredBin, setHoveredBin] = useState<WasteCategory | null>(null);
  const shakeControls = useAnimationControls();

  useEffect(() => {
    if (shakeKey > 0) {
      void shakeControls.start({
        x: [0, -10, 10, -7, 7, -3, 3, 0],
        transition: { duration: 0.36 },
      });
    }
  }, [shakeKey, shakeControls]);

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

  const measureBinRects = (): BinRectMap => {
    const rects: BinRectMap = {};

    for (const { category } of BIN_CONFIGS) {
      const node = binRefs.current[category];
      if (node) {
        rects[category] = node.getBoundingClientRect();
      }
    }

    return rects;
  };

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
      onDropInBin(hit);
    }
  };

  return (
    <motion.div
      animate={shakeControls}
      className="relative flex flex-1 flex-col justify-between px-3 pb-4 pt-3 sm:px-5 sm:pb-5"
    >
      {/* Decorative soft clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 flex justify-between px-6 opacity-50"
      >
        <div className="h-7 w-20 rounded-full bg-white/70 blur-[1px]" />
        <div className="h-6 w-16 rounded-full bg-white/60 blur-[1px]" />
      </div>

      {/* Falling lane */}
      <div
        ref={dropZoneRef}
        className="relative min-h-[300px] flex-1 overflow-visible sm:min-h-[340px]"
      >
        {/* Subtle vertical guide track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 top-2 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-600/10 via-emerald-600/15 to-transparent"
        />

        {/* Educational feedback toast */}
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              className={`pointer-events-none absolute inset-x-2 top-2 z-30 mx-auto max-w-[460px] rounded-2xl border px-3.5 py-2.5 text-center shadow-lg sm:inset-x-6 ${
                toast.kind === "correct"
                  ? "border-emerald-300 bg-emerald-600 text-white"
                  : "border-rose-300 bg-rose-600 text-white"
              }`}
            >
              <div className="text-[0.84rem] font-extrabold tracking-tight sm:text-[0.9rem]">
                {toast.message}
              </div>
              {toast.tip && (
                <div className="mt-0.5 text-[0.76rem] font-medium leading-snug text-white/95 sm:text-[0.8rem]">
                  {toast.tip}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active draggable waste item */}
        <AnimatePresence>
          {activeItem && (
            <FallingItem
              key={activeItem.instanceId}
              activeItem={activeItem}
              y={itemY}
              isPaused={isPaused}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
            />
          )}
        </AnimatePresence>

        {/* Pause overlay */}
        <AnimatePresence>
          {isPaused && (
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

"use client";

import { useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import type { ActiveFallingItem, ViewportPoint } from "@shared/types/waste-game";
import { extractViewportPoint } from "@frontend/utils/waste-game";

interface FallingItemProps {
  activeItem: ActiveFallingItem;
  y: number;
  isPaused: boolean;
  onDragStart: () => void;
  onDragMove: (point: ViewportPoint) => void;
  onDragEnd: (point: ViewportPoint) => void;
}

export function FallingItem({
  activeItem,
  y,
  isPaused,
  onDragStart,
  onDragMove,
  onDragEnd,
}: FallingItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = () => {
    setIsDragging(true);
    onDragStart();
  };

  const handleDrag = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const point = extractViewportPoint(event, info.point);
    onDragMove(point);
  };

  const handleDragEnd = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    setIsDragging(false);
    const point = extractViewportPoint(event, info.point);
    onDragEnd(point);
  };

  const wobbleEnabled = !isPaused && !isDragging && !prefersReducedMotion;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center"
      style={{ transform: `translate3d(0, ${y}px, 0)` }}
    >
      <motion.div
        key={activeItem.instanceId}
        initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.6 }}
        animate={{
          opacity: 1,
          scale: 1,
          rotate: wobbleEnabled ? [-2.5, 2.5, -2.5] : 0,
        }}
        exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.45 }}
        transition={{
          opacity: { duration: 0.18 },
          scale: { type: "spring", stiffness: 420, damping: 22 },
          rotate: wobbleEnabled
            ? { duration: 1.9, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.15 },
        }}
        drag={!isPaused}
        dragSnapToOrigin
        dragElastic={0.18}
        dragMomentum={false}
        whileDrag={
          prefersReducedMotion
            ? { zIndex: 40 }
            : { scale: 1.12, zIndex: 40, rotate: -4 }
        }
        whileHover={!isPaused && !prefersReducedMotion ? { scale: 1.05 } : undefined}
        onDragStart={handleStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        style={{ touchAction: "none" }}
        aria-label={`${activeItem.item.name}. Drag into Wet, Dry, or Hazardous bin.`}
        className={`pointer-events-auto relative flex w-[138px] select-none flex-col items-center rounded-[24px] border-2 border-b-[5px] border-white border-b-[#cbd5e1] bg-white px-3 py-3 text-center shadow-[0_18px_36px_-14px_rgba(15,23,42,0.28)] will-change-transform sm:w-[154px] sm:py-3.5 ${
          isPaused
            ? "cursor-not-allowed opacity-75"
            : "cursor-grab active:cursor-grabbing"
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none text-[2.75rem] leading-none sm:text-[3.1rem]"
        >
          {activeItem.item.emoji}
        </span>
        <span className="pointer-events-none mt-1.5 text-[0.82rem] font-extrabold leading-tight text-[#111314] sm:text-[0.88rem]">
          {activeItem.item.name}
        </span>
      </motion.div>

      {/* Soft ground shadow beneath the falling item */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isDragging ? 0.12 : 0.24,
          scaleX: wobbleEnabled ? [0.92, 1.04, 0.92] : 1,
        }}
        transition={
          wobbleEnabled
            ? { duration: 1.9, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.2 }
        }
        className="mt-2 h-2.5 w-24 rounded-full bg-slate-900/35 blur-[4px]"
      />
    </div>
  );
}

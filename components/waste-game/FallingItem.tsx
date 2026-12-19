"use client";

import { motion, type PanInfo } from "framer-motion";
import type { ActiveFallingItem, ViewportPoint } from "@/types/waste-game";
import { extractViewportPoint } from "@/utils/waste-game";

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
    const point = extractViewportPoint(event, info.point);
    onDragEnd(point);
  };

  return (
    <div
      className="pointer-events-none absolute inset-x-0 z-20 flex justify-center"
      style={{ top: `${y}px` }}
    >
      <motion.div
        key={activeItem.instanceId}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.4 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        drag={!isPaused}
        dragSnapToOrigin
        dragElastic={0.18}
        dragMomentum={false}
        whileDrag={{ scale: 1.12, zIndex: 40, rotate: -3 }}
        whileHover={!isPaused ? { scale: 1.05 } : undefined}
        onDragStart={onDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        style={{ touchAction: "none" }}
        aria-label={`${activeItem.item.name}. Drag into Wet, Dry, or Hazardous bin.`}
        className={`pointer-events-auto flex w-[138px] select-none flex-col items-center rounded-[24px] border-2 border-b-[5px] border-white border-b-[#cbd5e1] bg-white px-3 py-3 text-center shadow-[0_18px_36px_-14px_rgba(15,23,42,0.28)] sm:w-[154px] sm:py-3.5 ${
          isPaused
            ? "cursor-not-allowed opacity-70"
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
    </div>
  );
}

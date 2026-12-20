"use client";

import { useRef, useState, useSyncExternalStore, type TouchEvent } from "react";
import type { Vec2 } from "@shared/types/litter-run";

interface VirtualJoystickProps {
  onChange: (vec: Vec2) => void;
}

const MAX_RADIUS_PX = 42;

function subscribeTouchDevice(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getTouchDeviceSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0
  );
}

function getServerTouchSnapshot(): boolean {
  return false;
}

export function VirtualJoystick({ onChange }: VirtualJoystickProps) {
  const isTouchDevice = useSyncExternalStore(
    subscribeTouchDevice,
    getTouchDeviceSnapshot,
    getServerTouchSnapshot,
  );

  const baseRef = useRef<HTMLDivElement | null>(null);
  const activeTouchIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<Vec2>({ x: 0, y: 0 });

  if (!isTouchDevice) {
    return null;
  }

  const updateFromTouch = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;

    const rect = base.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(MAX_RADIUS_PX, dist);
    const ratio = dist > 0 ? clampedDist / dist : 0;

    const offsetX = dx * ratio;
    const offsetY = dy * ratio;

    setKnob({ x: offsetX, y: offsetY });
    onChange({
      x: offsetX / MAX_RADIUS_PX,
      y: offsetY / MAX_RADIUS_PX,
    });
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (activeTouchIdRef.current !== null) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    activeTouchIdRef.current = touch.identifier;
    updateFromTouch(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (activeTouchIdRef.current === null) return;
    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      if (touch.identifier === activeTouchIdRef.current) {
        updateFromTouch(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (activeTouchIdRef.current === null) return;
    for (let i = 0; i < event.changedTouches.length; i++) {
      if (event.changedTouches[i].identifier === activeTouchIdRef.current) {
        activeTouchIdRef.current = null;
        setKnob({ x: 0, y: 0 });
        onChange({ x: 0, y: 0 });
        break;
      }
    }
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Movement joystick"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={{ touchAction: "none" }}
      className="absolute bottom-5 left-5 z-20 flex h-28 w-28 select-none items-center justify-center rounded-full border-2 border-white/70 bg-[#111314]/35 backdrop-blur-[2px]"
    >
      <div
        style={{ transform: `translate3d(${knob.x}px, ${knob.y}px, 0)` }}
        className="pointer-events-none h-12 w-12 rounded-full border-2 border-[#111314] bg-[#d2ef63] shadow-md"
      />
    </div>
  );
}

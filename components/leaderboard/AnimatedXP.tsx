"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedXPProps {
  value: number;
  className?: string;
  suffix?: string;
}

export function AnimatedXP({
  value,
  className,
  suffix = " XP",
}: AnimatedXPProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousRef = useRef(value);

  useEffect(() => {
    const startValue = previousRef.current;
    previousRef.current = value;

    if (startValue === value) {
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const id = window.requestAnimationFrame(() => setDisplayValue(value));
      return () => window.cancelAnimationFrame(id);
    }

    const duration = 520;
    let frameId = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + (value - startValue) * eased);
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <span className={className}>
      {displayValue.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

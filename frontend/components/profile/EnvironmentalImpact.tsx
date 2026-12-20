"use client";

import { useEffect, useState } from "react";
import type { EnvironmentalStat } from "@shared/types/profile";

interface EnvironmentalImpactProps {
  stats: readonly EnvironmentalStat[];
}

function AnimatedCounter({ target }: { target: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frameId: number;
    const duration = 700;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return <span>{count}</span>;
}

const STAT_ICONS: Record<EnvironmentalStat["iconName"], string> = {
  waste: "♻️",
  cleanup: "🌿",
  disposal: "🗂️",
  plastic: "🧴",
};

export function EnvironmentalImpact({ stats }: EnvironmentalImpactProps) {
  return (
    <section aria-labelledby="impact-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2
            id="impact-heading"
            className="text-lg font-bold tracking-tight text-[#14291D]"
          >
            Environmental Impact Overview
          </h2>
          <p className="text-xs text-[#14291D]/65">
            Your verified sustainability contributions across Greenblock
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="eco-card-3d group relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/85 p-5 shadow-[0_10px_30px_-12px_rgba(20,83,45,0.12)] backdrop-blur-md"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0FDF4] text-xl shadow-inner ring-1 ring-emerald-500/15 transition-transform group-hover:scale-110">
                {STAT_ICONS[stat.iconName]}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#10B981]">
                {stat.trend}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-3xl font-extrabold tracking-tight text-[#14532D]">
                <AnimatedCounter target={stat.value} />{" "}
                <span className="text-sm font-semibold text-[#14291D]/60">
                  {stat.unit}
                </span>
              </p>
              <p className="mt-1 text-xs font-medium text-[#14291D]/80">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

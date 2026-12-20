"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  formatUpgradePreview,
  getUpgradeCost,
  purchaseUpgrade,
  resetAllProgress,
  UPGRADE_DEFS,
} from "@frontend/game/litter-run/upgrades";
import type { PersistedProgress, UpgradeId } from "@shared/types/litter-run";

interface ShopOverlayProps {
  progress: PersistedProgress;
  onClose: () => void;
  onPurchaseSuccess: () => void;
}

export function ShopOverlay({
  progress,
  onClose,
  onPurchaseSuccess,
}: ShopOverlayProps) {
  const [pulseId, setPulseId] = useState<{ id: UpgradeId; key: number } | null>(
    null,
  );
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleBuy = (id: UpgradeId) => {
    const ok = purchaseUpgrade(id);
    if (!ok) return;

    setPulseId((prev) => ({ id, key: (prev?.key ?? 0) + 1 }));
    onPurchaseSuccess();
  };

  const handleConfirmReset = () => {
    resetAllProgress();
    setConfirmingReset(false);
    onPurchaseSuccess();
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Upgrades Shop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#0d1910]/85 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="mx-auto flex h-full w-full max-w-[780px] flex-col overflow-hidden rounded-[26px] border-2 border-white/80 bg-[#f6f7f5] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e4e6e1] bg-white px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="text-2xl">
              🛠️
            </span>
            <h2 className="text-[1.15rem] font-extrabold tracking-tight text-[#111314] sm:text-[1.3rem]">
              Upgrades Shop
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-full border border-amber-300 bg-amber-100 px-3.5 py-1 text-[0.88rem] font-extrabold tabular-nums text-amber-950">
              🪙 {progress.coins}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#d6dad2] bg-white px-4 text-[0.82rem] font-bold text-[#111314] transition-colors hover:bg-[#f1f3ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a]"
            >
              Done
            </button>
          </div>
        </div>

        {/* Cards grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            {UPGRADE_DEFS.map((def) => {
              const level = progress.upgrades[def.id];
              const isMax = level >= def.maxLevel;
              const cost = isMax ? 0 : getUpgradeCost(def, level);
              const canAfford = !isMax && progress.coins >= cost;
              const preview = formatUpgradePreview(def.id, level, def.maxLevel);
              const isPulsing = pulseId?.id === def.id;

              return (
                <motion.div
                  key={def.id}
                  animate={
                    isPulsing
                      ? { scale: [1, 1.04, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.28 }}
                  className="relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-[#e4e6e1] border-b-4 border-b-[#d2d6ce] bg-white p-3.5 shadow-sm sm:p-4"
                >
                  {/* Purchase sparkle */}
                  {isPulsing && (
                    <motion.span
                      key={pulseId.key}
                      aria-hidden="true"
                      initial={{ opacity: 1, scale: 0.5, y: 0 }}
                      animate={{ opacity: 0, scale: 1.7, y: -22 }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className="pointer-events-none absolute right-5 top-4 text-2xl"
                    >
                      ✨
                    </motion.span>
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f4f5f2] text-2xl"
                        >
                          {def.icon}
                        </span>
                        <div>
                          <div className="text-[0.95rem] font-extrabold leading-tight text-[#111314]">
                            {def.name}
                          </div>
                          <div className="mt-0.5 text-[0.74rem] font-medium text-[#5a605d]">
                            {def.effectPerLevel}
                          </div>
                        </div>
                      </div>

                      {isMax ? (
                        <span className="rounded-full bg-[#111314] px-2.5 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-[#d2ef63]">
                          MAX
                        </span>
                      ) : (
                        <span className="text-[0.72rem] font-bold tabular-nums text-[#5a605d]">
                          {level}/{def.maxLevel}
                        </span>
                      )}
                    </div>

                    {/* Level pips */}
                    <div
                      aria-label={`Level ${level} of ${def.maxLevel}`}
                      className="mt-3 flex gap-1.5"
                    >
                      {Array.from({ length: def.maxLevel }, (_, idx) => (
                        <span
                          key={idx}
                          className={`h-2 flex-1 rounded-full transition-colors ${
                            idx < level ? "bg-[#16a34a]" : "bg-[#e4e6e1]"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-[0.78rem] font-semibold text-[#2d3b2e]">
                      {preview}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleBuy(def.id)}
                    className={`mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full px-4 text-[0.86rem] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] focus-visible:ring-offset-2 ${
                      isMax
                        ? "cursor-not-allowed bg-[#e5e7eb] text-[#6b7280]"
                        : canAfford
                          ? "border-b-[3px] border-[#052e16] bg-[#16a34a] text-white hover:bg-[#15803d] active:scale-[0.98]"
                          : "cursor-not-allowed bg-[#eef0ec] text-[#848a86]"
                    }`}
                  >
                    {isMax ? (
                      <span>Maxed Out</span>
                    ) : (
                      <>
                        <span>Buy</span>
                        <span>•</span>
                        <span className="tabular-nums">🪙 {cost}</span>
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Footer with Reset Progress confirm step */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e4e6e1] bg-white px-4 py-2.5 sm:px-5">
          {confirmingReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[0.78rem] font-bold text-rose-700">
                Reset all coins, upgrades &amp; high score?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[36px] rounded-full bg-rose-600 px-3.5 text-[0.76rem] font-extrabold text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[36px] rounded-full border border-[#d6dad2] bg-white px-3.5 text-[0.76rem] font-bold text-[#111314] hover:bg-[#f1f3ee]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="min-h-[36px] rounded-full px-3 text-[0.76rem] font-bold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              Reset progress
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

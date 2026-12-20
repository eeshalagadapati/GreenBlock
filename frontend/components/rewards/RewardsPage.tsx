"use client";

import { useState } from "react";
import {
  CheckIcon,
  CloseIcon,
  CoinsIcon,
  GiftIcon,
  SparkleIcon,
} from "@frontend/components/ecoera/EcoIcons";
import { EcoPageShell } from "@frontend/components/ecoera/EcoPageShell";
import {
  INITIAL_REWARD_BALANCE_POINTS,
  INITIAL_REWARD_CATALOG,
  INITIAL_REWARD_TRANSACTIONS,
} from "@frontend/lib/ecoera/sample-data";
import type {
  RewardCatalogItem,
  RewardCategory,
  RewardTransactionItem,
} from "@shared/types/ecoera";

const CATEGORY_LABELS: Record<RewardCategory, string> = {
  all: "All Rewards",
  vouchers: "Vouchers",
  ecoGear: "Eco Gear",
  plantTree: "Plant a Tree",
  transit: "Transit",
};

function pointsToInr(points: number): string {
  return (points / 100).toFixed(2);
}

export function RewardsPage() {
  const [balancePoints, setBalancePoints] = useState(
    INITIAL_REWARD_BALANCE_POINTS,
  );
  const [category, setCategory] = useState<RewardCategory>("all");
  const [transactions, setTransactions] = useState<RewardTransactionItem[]>(
    INITIAL_REWARD_TRANSACTIONS,
  );
  const [pendingItem, setPendingItem] = useState<RewardCatalogItem | null>(null);
  const [redeemedMessage, setRedeemedMessage] = useState<string | null>(null);

  const filteredCatalog =
    category === "all"
      ? INITIAL_REWARD_CATALOG
      : INITIAL_REWARD_CATALOG.filter((item) => item.category === category);

  const handleConfirmRedeem = () => {
    if (!pendingItem) return;
    if (balancePoints < pendingItem.pointsCost) return;

    const nextBalance = balancePoints - pendingItem.pointsCost;
    const newTx: RewardTransactionItem = {
      id: `tx-${Date.now()}`,
      reason: `Redeemed: ${pendingItem.title}`,
      pointsDelta: -pendingItem.pointsCost,
      balanceAfter: nextBalance,
      dateLabel: "Just now",
      referenceType: "redemption",
    };

    setBalancePoints(nextBalance);
    setTransactions((prev) => [newTx, ...prev]);
    setRedeemedMessage(
      `Successfully redeemed "${pendingItem.title}"! Your voucher has been added to your wallet.`,
    );
    setPendingItem(null);
  };

  return (
    <EcoPageShell
      activeRoute="/rewards"
      badgeText="GreenBlock Reward Wallet"
      title="Rewards"
      subtitle="Convert your verified green actions into transit credits, zero-waste refills, and planted trees."
      headerIcon={<GiftIcon className="h-6 w-6 sm:h-7 sm:w-7" />}
      headerAside={
        <div className="rounded-2xl border border-[#A3E635]/40 bg-[#064E3B]/75 px-4 py-3 text-white shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
            <CoinsIcon className="h-3.5 w-3.5" />
            <span>Available Balance</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold">
              {balancePoints.toLocaleString("en-US")} pts
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-emerald-100">
              ₹{pointsToInr(balancePoints)}
            </span>
          </div>
          <p className="mt-1 text-[10px] font-medium text-emerald-100/80">
            100 Reward Points = ₹1.00 · Separate from XP
          </p>
        </div>
      }
    >
      {redeemedMessage && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#10B981]/40 bg-emerald-50 px-4 py-3 text-xs font-semibold text-[#14532D] shadow-sm sm:text-sm"
        >
          <div className="flex items-center gap-2">
            <CheckIcon className="h-4 w-4 shrink-0 text-[#10B981]" />
            <span>{redeemedMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setRedeemedMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Category filters */}
      <div
        role="group"
        aria-label="Reward categories"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-900/10 bg-white/90 p-3.5 shadow-sm backdrop-blur-md"
      >
        {(Object.keys(CATEGORY_LABELS) as RewardCategory[]).map((key) => {
          const active = category === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#14532D] text-white"
                  : "bg-emerald-50 text-[#14532D] hover:bg-emerald-100"
              }`}
            >
              {CATEGORY_LABELS[key]}
            </button>
          );
        })}
      </div>

      {/* Rewards catalog + Transaction ledger */}
      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        {/* Catalog */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {filteredCatalog.map((item) => {
            const canAfford = balancePoints >= item.pointsCost;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-emerald-900/10 bg-white/90 p-5 shadow-md shadow-emerald-950/[0.04] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#10B981]/45 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
                      {item.partner}
                    </span>
                    {item.badgeText && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#A3E635]/40 px-2.5 py-0.5 text-[10px] font-extrabold text-[#064E3B]">
                        <SparkleIcon className="h-2.5 w-2.5 text-[#14532D]" />
                        {item.badgeText}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-base font-extrabold text-[#14532D]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-emerald-900/10 pt-4">
                  <div>
                    <span className="block text-base font-black text-[#14532D]">
                      {item.pointsCost.toLocaleString("en-US")} pts
                    </span>
                    <span className="block text-[11px] font-medium text-slate-500">
                      ₹{pointsToInr(item.pointsCost)} · {item.stockLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => setPendingItem(item)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      canAfford
                        ? "bg-gradient-to-r from-[#14532D] to-[#10B981] text-white shadow-sm hover:brightness-105"
                        : "cursor-not-allowed bg-slate-100 text-slate-400"
                    }`}
                  >
                    {canAfford
                      ? "Redeem"
                      : `Need ${(item.pointsCost - balancePoints).toLocaleString("en-US")} pts`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Auditable Ledger */}
        <aside className="rounded-3xl border border-emerald-900/10 bg-white/90 p-5 shadow-md shadow-emerald-950/[0.04] backdrop-blur-md">
          <h2 className="text-base font-extrabold text-[#14532D]">
            Reward Ledger
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Auditable points history (100 pts = ₹1.00)
          </p>

          <ul className="mt-4 space-y-3">
            {transactions.map((tx) => {
              const isCredit = tx.pointsDelta > 0;
              return (
                <li
                  key={tx.id}
                  className="rounded-2xl border border-emerald-900/10 bg-[#F0FDF4]/70 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-[#14532D]">
                      {tx.reason}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-extrabold ${
                        isCredit ? "text-[#10B981]" : "text-amber-700"
                      }`}
                    >
                      {isCredit ? "+" : ""}
                      {tx.pointsDelta.toLocaleString("en-US")} pts
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{tx.dateLabel}</span>
                    <span>
                      Bal: {tx.balanceAfter.toLocaleString("en-US")} pts (₹
                      {pointsToInr(tx.balanceAfter)})
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>

      {/* Confirmation modal */}
      {pendingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="redeem-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Cancel redemption"
            onClick={() => setPendingItem(null)}
            className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-2xl">
            <h3
              id="redeem-confirm-title"
              className="text-lg font-extrabold text-[#14532D]"
            >
              Confirm Reward Redemption
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Redeem <strong>{pendingItem.title}</strong> from{" "}
              {pendingItem.partner} for{" "}
              <strong className="text-[#14532D]">
                {pendingItem.pointsCost.toLocaleString("en-US")} pts
              </strong>{" "}
              (₹{pointsToInr(pendingItem.pointsCost)})?
            </p>
            <div className="mt-4 rounded-2xl bg-[#F0FDF4] p-3 text-xs font-semibold text-[#14532D]">
              Remaining balance after redemption:{" "}
              {(balancePoints - pendingItem.pointsCost).toLocaleString("en-US")}{" "}
              pts (₹{pointsToInr(balancePoints - pendingItem.pointsCost)})
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingItem(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRedeem}
                className="rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                Confirm Redeem
              </button>
            </div>
          </div>
        </div>
      )}
    </EcoPageShell>
  );
}

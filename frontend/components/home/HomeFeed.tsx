"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { LeafMarkIcon } from "@frontend/components/icons";
import {
  useFeed,
  useIntersectionObserver,
  useVote,
} from "@frontend/hooks/use-reports";
import {
  REPORT_CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
  type FeedFilters,
  type FeedSort,
  type Report,
  type ReportCategory,
  type ReportStatus,
} from "@shared/types/report";
import {
  EmptyState,
  EndOfFeed,
  ErrorState,
  FeedSkeleton,
} from "./FeedStates";
import { PhotoLightbox } from "./PhotoLightbox";
import { ReportCard } from "./ReportCard";

const NEIGHBOURHOODS = [
  "Bachupally",
  "Miyapur",
  "KPHB Colony",
  "Lake View Park",
] as const;

const SORT_TABS: readonly { id: FeedSort; label: string }[] = [
  { id: "hot", label: "Hot" },
  { id: "new", label: "New" },
  { id: "top", label: "Top" },
  { id: "nearby", label: "Nearby" },
];

const CATEGORY_OPTIONS: readonly ReportCategory[] = [
  "overflowing_bin",
  "illegal_dump",
  "missed_collection",
  "litter_hotspot",
  "other",
];

const STATUS_OPTIONS: readonly ReportStatus[] = [
  "reported",
  "acknowledged",
  "in_progress",
  "resolved",
];

const STATS_STRIP = [
  {
    id: "streak",
    label: "Active streak",
    value: "12 days",
    hint: "Top 10% in ward",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    id: "points",
    label: "Eco points",
    value: "1,480 pts",
    hint: "+120 this week",
    accent: "from-teal-500 to-cyan-600",
  },
  {
    id: "impact",
    label: "Block impact",
    value: "38 kg cleared",
    hint: "14 issues resolved this week",
    accent: "from-lime-500 to-emerald-600",
  },
] as const;

interface ToastState {
  id: number;
  message: string;
  tone: "error" | "info";
}

/**
 * Mobile-first civic sustainability feed for the Greenblock Home page.
 * TODO: Replace dummy stats & neighbourhood switcher with real backend/auth state.
 */
export function HomeFeed() {
  const [neighbourhood, setNeighbourhood] = useState<string>(NEIGHBOURHOODS[0]);
  const [neighbourhoodMenuOpen, setNeighbourhoodMenuOpen] = useState(false);
  const [sort, setSort] = useState<FeedSort>("hot");
  const [filters, setFilters] = useState<FeedFilters>({});
  const [meTooIds, setMeTooIds] = useState<Set<string>>(() => new Set());
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    url: string;
    alt: string;
    title: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const switcherRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastCounterRef = useRef(0);

  const showToast = useCallback(
    (message: string, tone: ToastState["tone"] = "info") => {
      toastCounterRef.current += 1;
      const id = toastCounterRef.current;
      setToast({ id, message, tone });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3200);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleVoteError = useCallback(
    (message: string) => {
      showToast(message, "error");
    },
    [showToast],
  );

  const { castVote } = useVote({ onErrorToast: handleVoteError });

  const {
    data,
    error,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    dataUpdatedAt,
  } = useFeed(sort, filters);

  const reports = useMemo<Report[]>(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.items);
  }, [data]);

  const nowMs = dataUpdatedAt;

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const sentinelRef = useIntersectionObserver(
    handleLoadMore,
    Boolean(hasNextPage) && !isFetchingNextPage && !isLoading,
  );

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!neighbourhoodMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(event.target as Node)
      ) {
        setNeighbourhoodMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNeighbourhoodMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [neighbourhoodMenuOpen]);

  const handleToggleCategory = useCallback((category: ReportCategory) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === category ? undefined : category,
    }));
  }, []);

  const handleToggleStatus = useCallback((status: ReportStatus) => {
    setFilters((prev) => ({
      ...prev,
      status: prev.status === status ? undefined : status,
    }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({});
  }, []);

  const handleToggleMeToo = useCallback(
    (reportId: string) => {
      setMeTooIds((prev) => {
        const next = new Set(prev);
        if (next.has(reportId)) {
          next.delete(reportId);
        } else {
          next.add(reportId);
          showToast("Marked as affecting you too", "info");
        }
        return next;
      });
    },
    [showToast],
  );

  const handleShare = useCallback(
    async (report: Report) => {
      const shareUrl = `${window.location.origin}/report/${report.id}`;
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: report.title,
            text: `${report.title} — ${report.location.areaName}`,
            url: shareUrl,
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
        }
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Link copied to clipboard", "info");
      } catch {
        showToast("Unable to copy link", "error");
      }
    },
    [showToast],
  );

  const handleCloseLightbox = useCallback(() => {
    setLightboxPhoto(null);
  }, []);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (window.scrollY <= 0 && !isPullRefreshing) {
      touchStartYRef.current = event.touches[0].clientY;
    } else {
      touchStartYRef.current = null;
    }
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null || isPullRefreshing) return;
    const delta = event.touches[0].clientY - touchStartYRef.current;
    if (delta > 0 && window.scrollY <= 0) {
      setPullDistance(Math.min(delta * 0.5, 84));
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = async () => {
    const distance = pullDistance;
    touchStartYRef.current = null;
    if (distance >= 56 && !isPullRefreshing) {
      setIsPullRefreshing(true);
      setPullDistance(52);
      try {
        await refetch();
      } finally {
        setIsPullRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  };

  const hasFilters = Boolean(filters.category || filters.status);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 pb-10"
    >
      {/* Pull-to-refresh indicator (mobile) */}
      <AnimatePresence>
        {(pullDistance > 8 || isPullRefreshing) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: Math.max(pullDistance, 40) }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-center overflow-hidden text-[0.78rem] font-semibold text-emerald-700 dark:text-emerald-300"
          >
            <span className="inline-flex items-center gap-2">
              <span
                className={`h-4 w-4 rounded-full border-2 border-emerald-600 border-t-transparent ${
                  isPullRefreshing ? "animate-spin" : ""
                }`}
              />
              {isPullRefreshing
                ? "Refreshing neighbourhood feed..."
                : pullDistance >= 56
                  ? "Release to refresh"
                  : "Pull to refresh"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Top Feed Bar: logo, neighbourhood switcher, notification bell */}
      <div className="sticky top-0 z-30 -mx-1 rounded-2xl border border-slate-200/80 bg-white/90 px-3 py-2.5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:mx-0 sm:px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <LeafMarkIcon className="h-5 w-5" />
            </div>

            <div ref={switcherRef} className="relative min-w-0">
              <button
                type="button"
                aria-expanded={neighbourhoodMenuOpen}
                aria-haspopup="listbox"
                onClick={() => setNeighbourhoodMenuOpen((open) => !open)}
                className="flex min-w-0 items-center gap-1 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <span className="min-w-0">
                  <span className="block text-[0.65rem] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                    Neighbourhood
                  </span>
                  <span className="block truncate text-[0.9rem] font-bold text-slate-900 dark:text-white">
                    {neighbourhood}
                  </span>
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                    neighbourhoodMenuOpen ? "rotate-180" : ""
                  }`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {neighbourhoodMenuOpen && (
                <ul
                  role="listbox"
                  aria-label="Select neighbourhood"
                  className="absolute left-0 top-full z-40 mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  {NEIGHBOURHOODS.map((area) => {
                    const selected = area === neighbourhood;
                    return (
                      <li key={area} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onClick={() => {
                            setNeighbourhood(area);
                            setNeighbourhoodMenuOpen(false);
                            showToast(`Viewing ${area} feed`, "info");
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[0.84rem] transition-colors ${
                            selected
                              ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span>{area}</span>
                          {selected && <span aria-hidden="true">✓</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/report/new"
              className="hidden items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[0.78rem] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:inline-flex"
            >
              <span>+ Report</span>
            </Link>
            <button
              type="button"
              onClick={() =>
                showToast("3 neighbourhood updates since yesterday", "info")
              }
              aria-label="Notifications: 3 unread"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.9}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-[18px] w-[18px]"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-500 px-1 text-[0.62rem] font-bold text-white"
              >
                3
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal scrollable stats strip (dummy values) */}
      <section
        aria-label="Your weekly sustainability snapshot"
        className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0"
      >
        {STATS_STRIP.map((stat) => (
          <div
            key={stat.id}
            className="min-w-[172px] shrink-0 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-1"
          >
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full bg-gradient-to-r ${stat.accent}`}
              />
              <span className="text-[0.72rem] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {stat.label}
              </span>
            </div>
            <p className="mt-1.5 text-[1.2rem] font-bold tracking-tight text-slate-900 dark:text-white">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[0.72rem] font-medium text-emerald-700 dark:text-emerald-400">
              {stat.hint}
            </p>
          </div>
        ))}
      </section>

      {/* Sort tabs with animated underline */}
      <div
        role="tablist"
        aria-label="Sort reports"
        className="flex border-b border-slate-200 dark:border-slate-800"
      >
        {SORT_TABS.map(({ id, label }) => {
          const isActive = sort === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSort(id)}
              className={`relative flex-1 px-2 py-2.5 text-[0.88rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${
                isActive
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {label}
              {isActive && (
                <motion.span
                  layoutId="home-sort-underline"
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  className="absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Category & status filter chips */}
      <div className="space-y-2">
        <div
          aria-label="Filter by category"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CATEGORY_OPTIONS.map((category) => {
            const active = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => handleToggleCategory(category)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[0.75rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-700"
                }`}
              >
                {REPORT_CATEGORY_LABELS[category]}
              </button>
            );
          })}
        </div>

        <div
          aria-label="Filter by status"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {STATUS_OPTIONS.map((status) => {
            const active = filters.status === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => handleToggleStatus(status)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[0.75rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  active
                    ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-slate-950"
                    : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-700"
                }`}
              >
                {REPORT_STATUS_LABELS[status]}
              </button>
            );
          })}

          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-1 shrink-0 rounded-full px-2.5 py-1 text-[0.74rem] font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Feed list */}
      <section aria-label="Neighbourhood issue reports" className="flex flex-col gap-3.5">
        {isLoading ? (
          <FeedSkeleton count={2} />
        ) : isError ? (
          <ErrorState
            message={error?.message}
            onRetry={() => void refetch()}
          />
        ) : reports.length === 0 ? (
          <EmptyState
            hasFilters={hasFilters}
            onResetFilters={handleResetFilters}
          />
        ) : (
          <>
            <AnimatePresence mode="popLayout">
              {reports.map((report, index) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  index={index}
                  nowMs={nowMs}
                  isMeTooActive={meTooIds.has(report.id)}
                  onVote={castVote}
                  onOpenPhoto={setLightboxPhoto}
                  onToggleMeToo={handleToggleMeToo}
                  onShare={handleShare}
                />
              ))}
            </AnimatePresence>

            {/* Infinite scroll sentinel */}
            {hasNextPage && (
              <div ref={sentinelRef} className="flex justify-center py-4">
                {isFetchingNextPage ? (
                  <FeedSkeleton count={1} />
                ) : (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-[0.8rem] font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    Load more reports
                  </button>
                )}
              </div>
            )}

            {!hasNextPage && <EndOfFeed />}
          </>
        )}
      </section>

      {/* Scroll-to-top button after 600px */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
            className="fixed bottom-24 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 lg:bottom-8 lg:right-8"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path d="m18 15-6-6-6 6" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Toast feedback (vote rollback errors, share/me-too confirmations) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={`fixed bottom-24 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl px-4 py-3 text-center text-[0.84rem] font-semibold shadow-xl lg:bottom-8 ${
              toast.tone === "error"
                ? "bg-rose-600 text-white"
                : "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen photo lightbox */}
      <PhotoLightbox photo={lightboxPhoto} onClose={handleCloseLightbox} />
    </div>
  );
}

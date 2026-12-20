"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { DEFAULT_PAGE_LIMIT, reportsApi } from "@frontend/lib/reports";
import { applyVoteCounts } from "@frontend/utils/ranking";
import type {
  FeedFilters,
  FeedPage,
  FeedSort,
  Report,
  VoteResult,
  VoteValue,
} from "@shared/types/report";

export const reportsKeys = {
  all: ["reports"] as const,
  feeds: () => [...reportsKeys.all, "feed"] as const,
  feed: (sort: FeedSort, filters: FeedFilters) =>
    [
      ...reportsKeys.feeds(),
      {
        sort,
        category: filters.category ?? null,
        status: filters.status ?? null,
      },
    ] as const,
  detail: (id: string) => [...reportsKeys.all, "detail", id] as const,
};

type FeedInfiniteData = InfiniteData<FeedPage, string | null>;

type CachedFeedSnapshot = Array<
  readonly [readonly unknown[], FeedInfiniteData | undefined]
>;

/** Updates a single report across every cached feed page matching the predicate. */
function patchReportInFeedCache(
  queryClient: ReturnType<typeof useQueryClient>,
  reportId: string,
  updater: (report: Report) => Report,
): void {
  queryClient.setQueriesData<FeedInfiniteData>(
    { queryKey: reportsKeys.feeds() },
    (existing) => {
      if (!existing) return existing;
      let changed = false;

      const pages = existing.pages.map((page) => {
        let pageChanged = false;
        const items = page.items.map((item) => {
          if (item.id !== reportId) return item;
          pageChanged = true;
          changed = true;
          return updater(item);
        });
        return pageChanged ? { ...page, items } : page;
      });

      return changed ? { ...existing, pages } : existing;
    },
  );
}

function restoreFeedSnapshots(
  queryClient: ReturnType<typeof useQueryClient>,
  snapshots: CachedFeedSnapshot,
): void {
  for (const [queryKey, data] of snapshots) {
    queryClient.setQueryData(queryKey, data);
  }
}

/**
 * Fetches a cursor-paginated feed of neighbourhood issue reports.
 * Query key encodes `sort` and `filters` so switching tabs or chips resets cleanly.
 */
export function useFeed(sort: FeedSort, filters: FeedFilters) {
  return useInfiniteQuery<
    FeedPage,
    Error,
    FeedInfiniteData,
    ReturnType<typeof reportsKeys.feed>,
    string | null
  >({
    queryKey: reportsKeys.feed(sort, filters),
    initialPageParam: null,
    queryFn: ({ pageParam }) =>
      reportsApi.fetchFeed({
        sort,
        filters,
        cursor: pageParam,
        limit: DEFAULT_PAGE_LIMIT,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

/** Observes a sentinel element to automatically load the next feed page on scroll. */
export function useIntersectionObserver(
  onIntersect: () => void,
  enabled: boolean,
) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onIntersect);

  useEffect(() => {
    callbackRef.current = onIntersect;
  }, [onIntersect]);

  useEffect(() => {
    if (!enabled) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          callbackRef.current();
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled]);

  return sentinelRef;
}

interface VoteMutationVariables {
  reportId: string;
  value: VoteValue;
  snapshots: CachedFeedSnapshot;
}

interface UseVoteOptions {
  onErrorToast?: (message: string) => void;
}

const VOTE_DEBOUNCE_MS = 280;

/**
 * Handles optimistic Reddit-style voting with rollback on error and debouncing
 * of rapid toggles per report so only the final desired vote is sent.
 */
export function useVote({ onErrorToast }: UseVoteOptions = {}) {
  const queryClient = useQueryClient();
  const pendingTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );
  const pendingSnapshotsRef = useRef<Map<string, CachedFeedSnapshot>>(
    new Map(),
  );
  const onErrorToastRef = useRef(onErrorToast);

  useEffect(() => {
    onErrorToastRef.current = onErrorToast;
  }, [onErrorToast]);

  useEffect(() => {
    const timers = pendingTimersRef.current;
    const snapshots = pendingSnapshotsRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
      snapshots.clear();
    };
  }, []);

  const mutation = useMutation<
    VoteResult,
    Error,
    VoteMutationVariables,
    { snapshots: CachedFeedSnapshot }
  >({
    mutationFn: ({ reportId, value }) => reportsApi.vote(reportId, value),
    onMutate: async ({ snapshots }) => {
      await queryClient.cancelQueries({ queryKey: reportsKeys.feeds() });
      return { snapshots };
    },
    onSuccess: (serverResult, { reportId }) => {
      // Only overwrite cache if no newer debounced toggle is waiting to send.
      if (pendingTimersRef.current.has(reportId)) return;
      patchReportInFeedCache(queryClient, reportId, (report) => ({
        ...report,
        upvotes: serverResult.upvotes,
        downvotes: serverResult.downvotes,
        userVote: serverResult.userVote,
      }));
    },
    onError: (error, { reportId }, context) => {
      if (pendingTimersRef.current.has(reportId)) return;
      if (context?.snapshots) {
        restoreFeedSnapshots(queryClient, context.snapshots);
      }
      onErrorToastRef.current?.(
        error.message || "Could not update vote. Reverted.",
      );
    },
    onSettled: (_data, _error, { reportId }) => {
      if (pendingTimersRef.current.has(reportId)) return;
      void queryClient.invalidateQueries({ queryKey: reportsKeys.feeds() });
    },
  });

  const mutateRef = useRef(mutation.mutate);
  useEffect(() => {
    mutateRef.current = mutation.mutate;
  }, [mutation.mutate]);

  /**
   * Optimistically toggles a vote right away, then debounces the network call
   * so rapid clicks send only the final state for that report.
   */
  const castVote = useCallback(
    (reportId: string, nextValue: VoteValue) => {
      if (!pendingSnapshotsRef.current.has(reportId)) {
        const snapshots = queryClient.getQueriesData<FeedInfiniteData>({
          queryKey: reportsKeys.feeds(),
        });
        pendingSnapshotsRef.current.set(reportId, snapshots);
      }

      patchReportInFeedCache(queryClient, reportId, (report) => {
        const updated = applyVoteCounts(
          report.upvotes,
          report.downvotes,
          report.userVote,
          nextValue,
        );
        return {
          ...report,
          upvotes: updated.upvotes,
          downvotes: updated.downvotes,
          userVote: updated.userVote,
        };
      });

      const existingTimer = pendingTimersRef.current.get(reportId);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      const timer = setTimeout(() => {
        pendingTimersRef.current.delete(reportId);
        const snapshots = pendingSnapshotsRef.current.get(reportId) ?? [];
        pendingSnapshotsRef.current.delete(reportId);

        mutateRef.current({ reportId, value: nextValue, snapshots });
      }, VOTE_DEBOUNCE_MS);

      pendingTimersRef.current.set(reportId, timer);
    },
    [queryClient],
  );

  return {
    castVote,
    isPending: mutation.isPending,
  };
}

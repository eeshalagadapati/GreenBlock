import type {
  FeedPage,
  FeedParams,
  Report,
  VoteResult,
  VoteValue,
} from "@shared/types/report";
import { applyVoteCounts, sortReports } from "@frontend/utils/ranking";
import { createSeedReports } from "./seed";

/**
 * Contract for fetching and voting on neighbourhood issue reports.
 * TODO: Replace MockReportsApi with a real HTTPS/Supabase implementation in index.ts.
 */
export interface ReportsApi {
  fetchFeed(params: FeedParams): Promise<FeedPage>;
  vote(reportId: string, value: VoteValue): Promise<VoteResult>;
  getById(reportId: string): Promise<Report | null>;
}

/**
 * Set between 0 and 1 (e.g. 0.5) to simulate random request failures
 * and demonstrate optimistic-vote rollback in the UI.
 */
export const FAIL_RATE = 0;

/** Default page size kept at 2 so infinite scroll pagination is visible with seed data. */
export const DEFAULT_PAGE_LIMIT = 2;

const MIN_LATENCY_MS = 300;
const MAX_LATENCY_MS = 500;

function randomLatencyMs(): number {
  return (
    MIN_LATENCY_MS +
    Math.floor(Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS + 1))
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function cloneReport(report: Report): Report {
  return {
    ...report,
    location: { ...report.location },
    author: { ...report.author },
  };
}

/**
 * In-memory mock implementation backed by Hyderabad seed data.
 * Latency is randomized between 300-500ms and respects FAIL_RATE.
 */
export class MockReportsApi implements ReportsApi {
  private reports: Report[] | null = null;

  private ensureReports(): Report[] {
    if (this.reports === null) {
      this.reports = createSeedReports();
    }
    return this.reports;
  }

  private maybeThrow(action: string): void {
    if (FAIL_RATE > 0 && Math.random() < FAIL_RATE) {
      throw new Error(`Unable to ${action}. Please try again.`);
    }
  }

  async fetchFeed({
    sort,
    filters,
    cursor = null,
    limit = DEFAULT_PAGE_LIMIT,
  }: FeedParams): Promise<FeedPage> {
    await delay(randomLatencyMs());
    this.maybeThrow("load reports");

    let filtered = this.ensureReports();

    if (filters?.category) {
      filtered = filtered.filter((item) => item.category === filters.category);
    }
    if (filters?.status) {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    const sorted = sortReports(filtered, sort);
    const startIndex = cursor ? Number.parseInt(cursor, 10) : 0;
    const safeStart =
      Number.isFinite(startIndex) && startIndex >= 0 ? startIndex : 0;
    const safeLimit = Math.max(1, limit);
    const slice = sorted.slice(safeStart, safeStart + safeLimit);
    const nextOffset = safeStart + slice.length;

    return {
      items: slice.map(cloneReport),
      nextCursor: nextOffset < sorted.length ? String(nextOffset) : null,
    };
  }

  async vote(reportId: string, value: VoteValue): Promise<VoteResult> {
    await delay(randomLatencyMs());
    this.maybeThrow("save your vote");

    const report = this.ensureReports().find((item) => item.id === reportId);
    if (!report) {
      throw new Error("Report not found.");
    }

    const updated = applyVoteCounts(
      report.upvotes,
      report.downvotes,
      report.userVote,
      value,
    );
    report.upvotes = updated.upvotes;
    report.downvotes = updated.downvotes;
    report.userVote = updated.userVote;

    return updated;
  }

  async getById(reportId: string): Promise<Report | null> {
    await delay(randomLatencyMs());
    const found = this.ensureReports().find((item) => item.id === reportId);
    return found ? cloneReport(found) : null;
  }
}

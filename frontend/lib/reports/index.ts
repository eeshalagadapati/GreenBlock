import { MockReportsApi, type ReportsApi } from "./api";

export { DEFAULT_PAGE_LIMIT, FAIL_RATE, MockReportsApi } from "./api";
export type { ReportsApi } from "./api";
export { REPORT_SEED_META, createSeedReports, hoursAgo } from "./seed";

/**
 * Active ReportsApi instance used across hooks and components.
 * TODO: Swap this export for a real HTTPS/Supabase API client once backend endpoints are live.
 */
export const reportsApi: ReportsApi = new MockReportsApi();

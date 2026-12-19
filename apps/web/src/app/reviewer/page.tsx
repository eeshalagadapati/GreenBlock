"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ISSUE_STATUS_META,
  ISSUE_STATUS_ORDER,
  type IssueCategoryDto,
  IssueStatus,
  type PaginatedIssuesResult,
  UserRole,
} from "@greenblock/shared";
import { ArrowRight, ListFilter, Map as MapIcon, Search, Table2 } from "lucide-react";
import { CategoryIcon } from "@/components/issues/category-icon";
import { extractSessionUser, GreenBlockPageShell } from "@/components/layout/greenblock-shell";
import { ReviewerIssuesMap } from "@/components/maps/reviewer-issues-map";
import { FadeIn } from "@/components/motion/motion-primitives";
import { Badge, IssueStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingPanel } from "@/components/ui/state-feedback";
import { authClient } from "@/lib/auth-client";
import { fetchIssueCategories, fetchReviewerIssues } from "@/lib/issues-api";

export default function ReviewerDashboardPage() {
  const { data: sessionData, isPending: sessionLoading } = authClient.useSession();
  const user = extractSessionUser(sessionData);
  const isReviewer = user?.role === UserRole.REVIEWER || user?.role === UserRole.ADMIN;

  const [categories, setCategories] = useState<IssueCategoryDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<IssueStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"split" | "table" | "map">("split");

  const [result, setResult] = useState<PaginatedIssuesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    void fetchIssueCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const retryLoadQueue = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  useEffect(() => {
    if (!isReviewer) return;
    let cancelled = false;
    fetchReviewerIssues({
      page,
      pageSize: 12,
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(categoryFilter ? { categoryId: categoryFilter } : {}),
      ...(searchQuery ? { search: searchQuery } : {}),
      ...(dateFrom ? { dateFrom: new Date(`${dateFrom}T00:00:00.000Z`).toISOString() } : {}),
      ...(dateTo ? { dateTo: new Date(`${dateTo}T23:59:59.999Z`).toISOString() } : {}),
      sortBy: "submittedAt",
      sortOrder,
    })
      .then((data) => {
        if (!cancelled) {
          setResult(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load reviewer queue.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    isReviewer,
    page,
    statusFilter,
    categoryFilter,
    searchQuery,
    dateFrom,
    dateTo,
    sortOrder,
    reloadTick,
  ]);

  return (
    <GreenBlockPageShell
      title="Reviewer Console"
      subtitle="Triage incoming complaints, inspect evidence and coordinates, and verify resolution proof."
      headerExtra={
        isReviewer ? (
          <div className="hidden items-center gap-1 rounded-[var(--gb-radius-pill)] border border-[var(--gb-border)] bg-white p-1 sm:inline-flex">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`rounded-[var(--gb-radius-pill)] px-3 py-1 text-xs font-semibold ${
                viewMode === "split"
                  ? "bg-[var(--gb-shell)] text-white"
                  : "text-[var(--gb-ink-muted)] hover:text-[var(--gb-ink)]"
              }`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1 rounded-[var(--gb-radius-pill)] px-3 py-1 text-xs font-semibold ${
                viewMode === "table"
                  ? "bg-[var(--gb-shell)] text-white"
                  : "text-[var(--gb-ink-muted)] hover:text-[var(--gb-ink)]"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1 rounded-[var(--gb-radius-pill)] px-3 py-1 text-xs font-semibold ${
                viewMode === "map"
                  ? "bg-[var(--gb-shell)] text-white"
                  : "text-[var(--gb-ink-muted)] hover:text-[var(--gb-ink)]"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Map
            </button>
          </div>
        ) : undefined
      }
    >
      <FadeIn className="space-y-5">
        {sessionLoading ? (
          <LoadingPanel label="Checking reviewer permissions" />
        ) : !user ? (
          <EmptyState
            title="Reviewer sign-in required"
            description="Sign in with a reviewer account to access the complaint management queue."
            action={
              <Link href="/auth?next=%2Freviewer">
                <Button>Sign In</Button>
              </Link>
            }
          />
        ) : !isReviewer ? (
          <ErrorState
            title="Reviewer permission required"
            message="Your account has Resident permissions. Only authorized GreenBlock reviewers can triage complaints or update resolution status."
          />
        ) : (
          <>
            {/* Status KPI Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {ISSUE_STATUS_ORDER.map((status) => {
                const count = result?.statusCounts?.[status] ?? 0;
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(active ? "" : status);
                      setPage(1);
                    }}
                    className={`rounded-[var(--gb-radius-lg)] border p-3.5 text-left transition-colors ${
                      active
                        ? "border-[var(--gb-primary)] bg-[var(--gb-success-bg)]"
                        : "border-[var(--gb-border)] bg-white hover:border-[var(--gb-border-strong)]"
                    }`}
                  >
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                      {ISSUE_STATUS_META[status].label}
                    </span>
                    <span className="mt-1 block font-mono text-2xl font-bold text-[var(--gb-ink)]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & Filters */}
            <Card>
              <CardContent className="grid gap-3 p-4 lg:grid-cols-12 lg:items-end">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPage(1);
                    setSearchQuery(searchInput.trim());
                  }}
                  className="flex gap-2 lg:col-span-4"
                >
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="rev-search" className="text-xs">
                      Search Complaint ID / Title / Location
                    </Label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--gb-ink-muted)]"
                        aria-hidden="true"
                      />
                      <Input
                        id="rev-search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="GB-2026-000001 or Maple Ave"
                        className="h-10 pl-9"
                      />
                    </div>
                  </div>
                  <Button type="submit" variant="secondary" size="md" className="mt-5">
                    Search
                  </Button>
                </form>

                <div className="space-y-1 lg:col-span-2">
                  <Label htmlFor="rev-category" className="text-xs">
                    Category
                  </Label>
                  <select
                    id="rev-category"
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-white px-3 text-sm text-[var(--gb-ink)]"
                  >
                    <option value="">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 lg:col-span-2">
                  <Label htmlFor="rev-from" className="text-xs">
                    From Date
                  </Label>
                  <Input
                    id="rev-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                      setPage(1);
                    }}
                    className="h-10"
                  />
                </div>

                <div className="space-y-1 lg:col-span-2">
                  <Label htmlFor="rev-to" className="text-xs">
                    To Date
                  </Label>
                  <Input
                    id="rev-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value);
                      setPage(1);
                    }}
                    className="h-10"
                  />
                </div>

                <div className="flex items-center gap-2 lg:col-span-2">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="rev-sort" className="text-xs">
                      Sort
                    </Label>
                    <select
                      id="rev-sort"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
                      className="h-10 w-full rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-white px-2.5 text-sm text-[var(--gb-ink)]"
                    >
                      <option value="desc">Newest first</option>
                      <option value="asc">Oldest first</option>
                    </select>
                  </div>
                  {statusFilter || categoryFilter || searchQuery || dateFrom || dateTo ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setStatusFilter("");
                        setCategoryFilter("");
                        setSearchInput("");
                        setSearchQuery("");
                        setDateFrom("");
                        setDateTo("");
                        setPage(1);
                      }}
                      className="mt-5"
                    >
                      Clear
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            {loading ? (
              <LoadingPanel label="Loading complaints queue" />
            ) : error ? (
              <ErrorState message={error} onRetry={retryLoadQueue} />
            ) : !result || result.items.length === 0 ? (
              <EmptyState
                icon={<ListFilter className="h-5 w-5" aria-hidden="true" />}
                title="No complaints match the current filters"
                description="Adjust search terms, date bounds, or status filters to view other reports."
              />
            ) : (
              <div className={viewMode === "split" ? "grid gap-5 xl:grid-cols-12" : "space-y-5"}>
                {viewMode !== "map" ? (
                  <div className={viewMode === "split" ? "xl:col-span-7" : ""}>
                    <div className="overflow-hidden rounded-[var(--gb-radius-xl)] border border-[var(--gb-border)] bg-white">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[var(--gb-border)] bg-[var(--gb-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                            <tr>
                              <th className="px-4 py-3">Complaint</th>
                              <th className="px-4 py-3">Category</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3">Submitted</th>
                              <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--gb-border)]">
                            {result.items.map((item) => (
                              <tr
                                key={item.id}
                                className="transition-colors hover:bg-[var(--gb-surface)]"
                              >
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-[var(--gb-ink)]">
                                      {item.complaintCode}
                                    </span>
                                    {item.location?.wasManuallyAdjusted ? (
                                      <Badge tone="info" className="text-[10px]">
                                        Pin Adjusted
                                      </Badge>
                                    ) : null}
                                  </div>
                                  <p className="mt-0.5 line-clamp-1 font-semibold text-[var(--gb-ink)]">
                                    {item.title}
                                  </p>
                                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--gb-ink-muted)]">
                                    {item.reporter?.name ?? "Resident"} ·{" "}
                                    {item.location?.formattedAddress ??
                                      `${item.location?.latitude.toFixed(4)}, ${item.location?.longitude.toFixed(4)}`}
                                  </p>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--gb-ink-secondary)]">
                                    <CategoryIcon
                                      iconKey={item.category.iconKey}
                                      className="h-3.5 w-3.5"
                                    />
                                    {item.category.name}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <IssueStatusBadge status={item.status} />
                                </td>
                                <td className="px-4 py-3.5 font-mono text-xs text-[var(--gb-ink-muted)]">
                                  {new Date(item.submittedAt).toLocaleDateString()}
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  <Link href={`/reviewer/${item.id}`}>
                                    <Button variant="outline" size="sm">
                                      Review
                                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Button>
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {result.pagination.totalPages > 1 ? (
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-[var(--gb-ink-muted)]">
                          Page {result.pagination.page} of {result.pagination.totalPages} (
                          {result.pagination.totalItems} complaints)
                        </span>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                          >
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= result.pagination.totalPages}
                            onClick={() => setPage((p) => p + 1)}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {viewMode !== "table" ? (
                  <div className={viewMode === "split" ? "xl:col-span-5" : ""}>
                    <ReviewerIssuesMap issues={result.items} />
                  </div>
                ) : null}
              </div>
            )}
          </>
        )}
      </FadeIn>
    </GreenBlockPageShell>
  );
}

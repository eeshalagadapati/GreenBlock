"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ISSUE_STATUS_META,
  ISSUE_STATUS_ORDER,
  IssueStatus,
  type PaginatedIssuesResult,
} from "@greenblock/shared";
import { ArrowRight, MapPin, MessageSquare, Paperclip, Search } from "lucide-react";
import { CategoryIcon } from "@/components/issues/category-icon";
import { extractSessionUser, GreenBlockPageShell } from "@/components/layout/greenblock-shell";
import { ReportSectionTabs } from "@/components/layout/report-section-tabs";
import { FadeIn } from "@/components/motion/motion-primitives";
import { IssueStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingPanel } from "@/components/ui/state-feedback";
import { authClient } from "@/lib/auth-client";
import { fetchMyIssues } from "@/lib/issues-api";

export default function MyReportsPage() {
  const { data: sessionData, isPending: sessionLoading } = authClient.useSession();
  const user = extractSessionUser(sessionData);

  const [statusFilter, setStatusFilter] = useState<IssueStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PaginatedIssuesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const retryLoadReports = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchMyIssues({
      page,
      pageSize: 10,
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(searchQuery ? { search: searchQuery } : {}),
      sortBy: "submittedAt",
      sortOrder: "desc",
    })
      .then((data) => {
        if (!cancelled) {
          setResult(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load your reports.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, page, statusFilter, searchQuery, reloadTick]);

  return (
    <GreenBlockPageShell title="Report">
      <FadeIn className="mx-auto w-full max-w-4xl space-y-5">
        <ReportSectionTabs activeTab="my-reports" />

        {sessionLoading ? (
          <LoadingPanel label="Checking authentication session" />
        ) : !user ? (
          <EmptyState
            title="Sign in to view your reports"
            description="Your submitted environmental complaints and reviewer updates are linked to your GreenBlock account."
            action={
              <Link href="/auth?next=%2Freports">
                <Button size="lg">Sign In</Button>
              </Link>
            }
          />
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPage(1);
                  setSearchQuery(searchInput.trim());
                }}
                className="flex w-full max-w-md gap-2"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--gb-ink-muted)]"
                    aria-hidden="true"
                  />
                  <Input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by GB-2026-... or title"
                    className="pl-9"
                  />
                </div>
                <Button type="submit" variant="outline" size="md">
                  Search
                </Button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("");
                    setPage(1);
                  }}
                  className={`rounded-[var(--gb-radius-pill)] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === ""
                      ? "border-[var(--gb-ink)] bg-[var(--gb-ink)] text-white"
                      : "border-[var(--gb-border)] bg-white text-[var(--gb-ink-secondary)] hover:bg-[var(--gb-surface-subtle)]"
                  }`}
                >
                  All
                </button>
                {ISSUE_STATUS_ORDER.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(status);
                      setPage(1);
                    }}
                    className={`rounded-[var(--gb-radius-pill)] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      statusFilter === status
                        ? "border-[var(--gb-primary)] bg-[var(--gb-primary)] text-white"
                        : "border-[var(--gb-border)] bg-white text-[var(--gb-ink-secondary)] hover:bg-[var(--gb-surface-subtle)]"
                    }`}
                  >
                    {ISSUE_STATUS_META[status].label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <LoadingPanel label="Loading your submitted reports" />
            ) : error ? (
              <ErrorState message={error} onRetry={retryLoadReports} />
            ) : !result || result.items.length === 0 ? (
              <EmptyState
                title={
                  statusFilter || searchQuery
                    ? "No matching reports found"
                    : "You haven't submitted any reports yet"
                }
                description={
                  statusFilter || searchQuery
                    ? "Try clearing your search or status filter."
                    : "Submit an environmental issue in your neighborhood to start tracking it."
                }
                action={
                  statusFilter || searchQuery ? (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setStatusFilter("");
                        setSearchInput("");
                        setSearchQuery("");
                        setPage(1);
                      }}
                    >
                      Reset Filters
                    </Button>
                  ) : (
                    <Link href="/report">
                      <Button>Submit a Report</Button>
                    </Link>
                  )
                }
              />
            ) : (
              <div className="space-y-3">
                {result.items.map((item) => (
                  <Card
                    key={item.id}
                    className="transition-colors hover:border-[var(--gb-border-strong)]"
                  >
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--gb-ink)]">
                            {item.complaintCode}
                          </span>
                          <IssueStatusBadge status={item.status} />
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--gb-ink-secondary)]">
                            <CategoryIcon iconKey={item.category.iconKey} className="h-3.5 w-3.5" />
                            {item.category.name}
                          </span>
                        </div>

                        <h2 className="truncate text-base font-bold text-[var(--gb-ink)]">
                          {item.title}
                        </h2>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--gb-ink-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {item.location?.formattedAddress ??
                              (item.location
                                ? `${item.location.latitude.toFixed(4)}, ${item.location.longitude.toFixed(4)}`
                                : "Location recorded")}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                            {item.attachmentCount} photo{item.attachmentCount === 1 ? "" : "s"}
                            {item.resolutionAttachmentCount > 0
                              ? ` · ${item.resolutionAttachmentCount} resolution proof`
                              : ""}
                          </span>
                          <time dateTime={item.submittedAt}>
                            Submitted {new Date(item.submittedAt).toLocaleDateString()}
                          </time>
                        </div>

                        <div className="flex items-start gap-1.5 rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 py-2 text-xs text-[var(--gb-ink-secondary)]">
                          <MessageSquare
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gb-primary)]"
                            aria-hidden="true"
                          />
                          <span className="line-clamp-1">
                            {item.latestUpdate ? (
                              <>
                                <strong className="font-semibold text-[var(--gb-ink)]">
                                  Latest update ({item.latestUpdate.actorName}):
                                </strong>{" "}
                                {item.latestUpdate.summary}
                              </>
                            ) : (
                              "Awaiting initial reviewer triage."
                            )}
                          </span>
                        </div>
                      </div>

                      <Link href={`/reports/${item.id}`} className="shrink-0">
                        <Button variant="outline" size="sm">
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}

                {result.pagination.totalPages > 1 ? (
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-[var(--gb-ink-muted)]">
                      Page {result.pagination.page} of {result.pagination.totalPages} (
                      {result.pagination.totalItems} total)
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
            )}
          </>
        )}
      </FadeIn>
    </GreenBlockPageShell>
  );
}

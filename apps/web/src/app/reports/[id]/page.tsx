"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AttachmentKind, type IssueDetailDto } from "@greenblock/shared";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { CategoryIcon } from "@/components/issues/category-icon";
import { IssueLifecycleStepper, IssueStatusTimeline } from "@/components/issues/issue-timeline";
import { extractSessionUser, GreenBlockPageShell } from "@/components/layout/greenblock-shell";
import { ReportSectionTabs } from "@/components/layout/report-section-tabs";
import { IssueLocationPicker } from "@/components/maps/issue-location-picker";
import { FadeIn } from "@/components/motion/motion-primitives";
import { Badge, IssueStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingPanel } from "@/components/ui/state-feedback";
import { authClient } from "@/lib/auth-client";
import { fetchIssueDetail } from "@/lib/issues-api";

export default function ResidentReportDetailPage() {
  const params = useParams<{ id: string }>();
  const issueId = params.id;

  const { data: sessionData, isPending: sessionLoading } = authClient.useSession();
  const user = extractSessionUser(sessionData);

  const [detail, setDetail] = useState<IssueDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const retryLoadDetail = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  useEffect(() => {
    if (!user || !issueId) return;
    let cancelled = false;
    fetchIssueDetail(issueId)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load complaint details.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, issueId, reloadTick]);

  const evidencePhotos =
    detail?.attachments.filter((a) => a.kind === AttachmentKind.EVIDENCE) ?? [];
  const resolutionPhotos =
    detail?.attachments.filter((a) => a.kind === AttachmentKind.RESOLUTION_PROOF) ?? [];

  return (
    <GreenBlockPageShell
      title="Report"
      headerExtra={
        <Link href="/reports">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to My Reports
          </Button>
        </Link>
      }
    >
      <FadeIn className="mx-auto w-full max-w-4xl space-y-6">
        <ReportSectionTabs activeTab="my-reports" />
        {sessionLoading ? (
          <LoadingPanel label="Checking session" />
        ) : !user ? (
          <EmptyState
            title="Sign in required"
            description="Sign in to view this environmental complaint and its status timeline."
            action={
              <Link href={`/auth?next=${encodeURIComponent(`/reports/${issueId}`)}`}>
                <Button>Sign In</Button>
              </Link>
            }
          />
        ) : loading ? (
          <LoadingPanel label="Loading complaint details" />
        ) : error ? (
          <ErrorState message={error} onRetry={retryLoadDetail} />
        ) : !detail ? (
          <EmptyState
            title="Complaint not found"
            description="We could not locate the requested complaint record."
          />
        ) : (
          <>
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[var(--gb-ink)]">
                      {detail.complaintCode}
                    </span>
                    <IssueStatusBadge status={detail.status} />
                    <Badge tone="neutral">
                      <CategoryIcon iconKey={detail.category.iconKey} className="h-3.5 w-3.5" />
                      {detail.category.name}
                    </Badge>
                  </div>
                  <time
                    dateTime={detail.submittedAt}
                    className="font-mono text-xs text-[var(--gb-ink-muted)]"
                  >
                    Submitted {new Date(detail.submittedAt).toLocaleString()}
                  </time>
                </div>
                <CardTitle className="mt-2 text-xl">{detail.title}</CardTitle>
                <CardDescription className="whitespace-pre-wrap text-[var(--gb-ink-secondary)]">
                  {detail.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <IssueLifecycleStepper currentStatus={detail.status} />
              </CardContent>
            </Card>

            {resolutionPhotos.length > 0 ? (
              <Card className="border-[var(--gb-success-border)] bg-[var(--gb-success-bg)]/40">
                <CardHeader>
                  <CardTitle>Resolution Evidence</CardTitle>
                  <CardDescription>
                    Uploaded by GreenBlock reviewers to verify remediation at the site.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {resolutionPhotos.map((photo) => (
                    <a
                      key={photo.id}
                      href={photo.readUrl ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="overflow-hidden rounded-[var(--gb-radius-lg)] border border-[var(--gb-success-border)] bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.readUrl ?? ""}
                        alt={photo.caption ?? "Resolution evidence"}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </a>
                  ))}
                </CardContent>
              </Card>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Status History</CardTitle>
                  <CardDescription>
                    Chronological record of verified complaint state transitions.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <IssueStatusTimeline history={detail.statusHistory} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Reviewer Updates</CardTitle>
                  <CardDescription>
                    Official notes published to you by GreenBlock reviewers.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {detail.publicUpdates.length === 0 ? (
                    <p className="text-sm text-[var(--gb-ink-muted)]">
                      No public reviewer updates posted yet.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {detail.publicUpdates.map((upd) => (
                        <li
                          key={upd.id}
                          className="rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-[var(--gb-surface-subtle)] p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--gb-ink)]">
                              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                              {upd.reviewerName}
                            </span>
                            <time className="font-mono text-[11px] text-[var(--gb-ink-muted)]">
                              {new Date(upd.createdAt).toLocaleString()}
                            </time>
                          </div>
                          <p className="mt-1.5 text-sm text-[var(--gb-ink-secondary)]">
                            {upd.summary}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Submitted Evidence ({evidencePhotos.length})</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  {evidencePhotos.map((photo) => (
                    <a
                      key={photo.id}
                      href={photo.readUrl ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="overflow-hidden rounded-[var(--gb-radius-md)] border border-[var(--gb-border)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.readUrl ?? ""}
                        alt="Submitted issue evidence"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </a>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Reported Location</CardTitle>
                </CardHeader>
                <CardContent>
                  {detail.location ? (
                    <IssueLocationPicker
                      mode="readonly"
                      value={{
                        latitude: detail.location.latitude,
                        longitude: detail.location.longitude,
                        accuracyMeters: detail.location.accuracyMeters ?? undefined,
                        locationSource: detail.location.locationSource,
                        formattedAddress: detail.location.formattedAddress ?? undefined,
                        wasManuallyAdjusted: detail.location.wasManuallyAdjusted,
                      }}
                    />
                  ) : (
                    <p className="text-sm text-[var(--gb-ink-muted)]">No location recorded.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </FadeIn>
    </GreenBlockPageShell>
  );
}

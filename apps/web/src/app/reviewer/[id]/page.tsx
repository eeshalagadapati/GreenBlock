"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ALLOWED_STATUS_TRANSITIONS,
  AttachmentKind,
  ISSUE_STATUS_META,
  type IssueDetailDto,
  IssueStatus,
  ReviewerActionType,
  UserRole,
} from "@greenblock/shared";
import { ArrowLeft, CheckCircle2, MessageSquarePlus, ShieldAlert } from "lucide-react";
import { CategoryIcon } from "@/components/issues/category-icon";
import { IssueLifecycleStepper, IssueStatusTimeline } from "@/components/issues/issue-timeline";
import { MediaUploader } from "@/components/issues/media-uploader";
import { extractSessionUser, GreenBlockPageShell } from "@/components/layout/greenblock-shell";
import { IssueLocationPicker } from "@/components/maps/issue-location-picker";
import { FadeIn } from "@/components/motion/motion-primitives";
import { Badge, IssueStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/input";
import {
  EmptyState,
  ErrorState,
  LoadingPanel,
  SuccessBanner,
} from "@/components/ui/state-feedback";
import { authClient } from "@/lib/auth-client";
import {
  addReviewerNote,
  fetchReviewerIssueDetail,
  updateIssueStatusByReviewer,
} from "@/lib/issues-api";
import type { UploadedMediaItem } from "@/lib/media-upload";

export default function ReviewerIssueDetailPage() {
  const params = useParams<{ id: string }>();
  const issueId = params.id;

  const { data: sessionData, isPending: sessionLoading } = authClient.useSession();
  const user = extractSessionUser(sessionData);
  const isReviewer = user?.role === UserRole.REVIEWER || user?.role === UserRole.ADMIN;

  const [detail, setDetail] = useState<IssueDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [targetStatus, setTargetStatus] = useState<IssueStatus | "">("");
  const [transitionNote, setTransitionNote] = useState("");
  const [resolutionUploads, setResolutionUploads] = useState<UploadedMediaItem[]>([]);
  const [transitioning, setTransitioning] = useState(false);
  const [transitionError, setTransitionError] = useState<string | null>(null);
  const [transitionSuccess, setTransitionSuccess] = useState<string | null>(null);

  const [noteType, setNoteType] = useState<
    typeof ReviewerActionType.PUBLIC_UPDATE | typeof ReviewerActionType.INTERNAL_NOTE
  >(ReviewerActionType.PUBLIC_UPDATE);
  const [noteText, setNoteText] = useState("");
  const [noteSubmitting, setNoteSubmitting] = useState(false);

  const retryLoadDetail = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  useEffect(() => {
    if (!isReviewer || !issueId) return;
    let cancelled = false;
    fetchReviewerIssueDetail(issueId)
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
        setError(null);
        const nextAllowed = ALLOWED_STATUS_TRANSITIONS[data.status];
        setTargetStatus(nextAllowed[0] ?? "");
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load complaint details.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isReviewer, issueId, reloadTick]);

  const evidencePhotos =
    detail?.attachments.filter((a) => a.kind === AttachmentKind.EVIDENCE) ?? [];
  const existingResolutionPhotos =
    detail?.attachments.filter((a) => a.kind === AttachmentKind.RESOLUTION_PROOF) ?? [];
  const allowedTargets = detail ? ALLOWED_STATUS_TRANSITIONS[detail.status] : [];

  const targetRequiresProof =
    targetStatus !== "" && ISSUE_STATUS_META[targetStatus].requiresResolutionEvidence;
  const hasAnyResolutionProof = existingResolutionPhotos.length + resolutionUploads.length > 0;

  const handleTransition = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!detail || !targetStatus) return;

    setTransitionError(null);
    setTransitionSuccess(null);
    setTransitioning(true);

    try {
      const updated = await updateIssueStatusByReviewer(detail.id, {
        toStatus: targetStatus,
        ...(transitionNote.trim().length >= 3 ? { note: transitionNote.trim() } : {}),
        ...(resolutionUploads.length > 0
          ? { resolutionAttachmentIds: resolutionUploads.map((item) => item.id) }
          : {}),
      });
      setDetail(updated);
      setResolutionUploads([]);
      setTransitionNote("");
      const nextAllowed = ALLOWED_STATUS_TRANSITIONS[updated.status];
      setTargetStatus(nextAllowed[0] ?? "");
      setTransitionSuccess(
        `Complaint ${updated.complaintCode} transitioned to ${ISSUE_STATUS_META[updated.status].label}.`,
      );
    } catch (err: unknown) {
      setTransitionError(err instanceof Error ? err.message : "Failed to update complaint status.");
    } finally {
      setTransitioning(false);
    }
  };

  const handleAddNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!detail || noteText.trim().length < 3) return;
    setNoteSubmitting(true);
    setTransitionError(null);
    try {
      const updated = await addReviewerNote(detail.id, {
        actionType: noteType,
        note: noteText.trim(),
      });
      setDetail(updated);
      setNoteText("");
    } catch (err: unknown) {
      setTransitionError(err instanceof Error ? err.message : "Failed to add note.");
    } finally {
      setNoteSubmitting(false);
    }
  };

  return (
    <GreenBlockPageShell
      title={detail ? `Review ${detail.complaintCode}` : "Reviewer Inspection"}
      subtitle={detail ? detail.title : "Inspect evidence, coordinates, and lifecycle controls."}
      headerExtra={
        <Link href="/reviewer">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Queue
          </Button>
        </Link>
      }
    >
      <FadeIn className="space-y-6">
        {sessionLoading ? (
          <LoadingPanel label="Checking reviewer permissions" />
        ) : !isReviewer ? (
          <ErrorState
            title="Reviewer permission required"
            message="Only GreenBlock reviewers can inspect and transition complaints."
          />
        ) : loading ? (
          <LoadingPanel label="Loading complaint inspection view" />
        ) : error ? (
          <ErrorState message={error} onRetry={retryLoadDetail} />
        ) : !detail ? (
          <EmptyState
            title="Complaint not found"
            description="Could not find the requested complaint."
          />
        ) : (
          <>
            {transitionSuccess ? (
              <SuccessBanner
                title="Lifecycle updated"
                referenceCode={detail.complaintCode}
                description={transitionSuccess}
              />
            ) : null}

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
                  <div className="text-xs text-[var(--gb-ink-muted)]">
                    Reported by{" "}
                    <strong className="text-[var(--gb-ink)]">{detail.reporter.name}</strong>
                    {detail.reporter.email ? ` (${detail.reporter.email})` : ""} ·{" "}
                    {new Date(detail.submittedAt).toLocaleString()}
                  </div>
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

            <div className="grid gap-6 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-7">
                <Card>
                  <CardHeader>
                    <CardTitle>Resident Evidence ({evidencePhotos.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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
                          alt="Resident evidence"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </a>
                    ))}
                  </CardContent>
                </Card>

                {existingResolutionPhotos.length > 0 ? (
                  <Card className="border-[var(--gb-success-border)]">
                    <CardHeader>
                      <CardTitle>
                        Submitted Resolution Proof ({existingResolutionPhotos.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {existingResolutionPhotos.map((photo) => (
                        <a
                          key={photo.id}
                          href={photo.readUrl ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="overflow-hidden rounded-[var(--gb-radius-md)] border border-[var(--gb-success-border)]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.readUrl ?? ""}
                            alt="Resolution proof"
                            className="aspect-[4/3] w-full object-cover"
                          />
                        </a>
                      ))}
                    </CardContent>
                  </Card>
                ) : null}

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
                    ) : null}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6 xl:col-span-5">
                <Card>
                  <CardHeader>
                    <CardTitle>Lifecycle Transition Controls</CardTitle>
                    <CardDescription>
                      Advance this complaint through verified stages. Resolution proof is required
                      for Resolution Submitted and Resolved.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {transitionError ? (
                      <div className="mb-4">
                        <ErrorState title="Action blocked" message={transitionError} />
                      </div>
                    ) : null}

                    {allowedTargets.length === 0 ? (
                      <div className="flex items-center gap-2 rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-[var(--gb-surface-subtle)] p-4 text-sm text-[var(--gb-ink-secondary)]">
                        <CheckCircle2 className="h-4 w-4 text-[var(--gb-primary)]" />
                        This complaint is <strong>Closed</strong> (terminal state).
                      </div>
                    ) : (
                      <form onSubmit={handleTransition} className="space-y-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="next-status-select">Next Permitted Status</Label>
                          <select
                            id="next-status-select"
                            value={targetStatus}
                            onChange={(e) => setTargetStatus(e.target.value as IssueStatus)}
                            className="h-11 w-full rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-white px-3 text-sm font-medium text-[var(--gb-ink)]"
                          >
                            {allowedTargets.map((st) => (
                              <option key={st} value={st}>
                                {ISSUE_STATUS_META[st].label} — {ISSUE_STATUS_META[st].description}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="transition-note">Transition Note</Label>
                          <Textarea
                            id="transition-note"
                            value={transitionNote}
                            onChange={(e) => setTransitionNote(e.target.value)}
                            placeholder="Document verification findings, remediation details, or closure notes..."
                          />
                        </div>

                        {targetRequiresProof ||
                        detail.status === IssueStatus.IN_PROGRESS ||
                        detail.status === IssueStatus.RESOLUTION_SUBMITTED ? (
                          <div className="rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4">
                            <MediaUploader
                              kind={AttachmentKind.RESOLUTION_PROOF}
                              variant="reviewer-proof"
                              items={resolutionUploads}
                              onChange={setResolutionUploads}
                              label="Resolution Evidence Photographs"
                              helperText="Attach on-site cleanup or remediation photos before submitting resolution."
                            />
                            {targetRequiresProof && !hasAnyResolutionProof ? (
                              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--gb-warning-ink)]">
                                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                                Upload at least 1 resolution evidence photo to enable this
                                transition.
                              </p>
                            ) : null}
                          </div>
                        ) : null}

                        <Button
                          type="submit"
                          isLoading={transitioning}
                          disabled={
                            !targetStatus || (targetRequiresProof && !hasAnyResolutionProof)
                          }
                          className="w-full"
                          size="lg"
                        >
                          Update Status to{" "}
                          {targetStatus ? ISSUE_STATUS_META[targetStatus].label : ""}
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Add Reviewer Note</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddNote} className="space-y-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setNoteType(ReviewerActionType.PUBLIC_UPDATE)}
                          className={`flex-1 rounded-[var(--gb-radius-pill)] border px-3 py-1.5 text-xs font-semibold ${
                            noteType === ReviewerActionType.PUBLIC_UPDATE
                              ? "border-[var(--gb-primary)] bg-[var(--gb-success-bg)] text-[var(--gb-success-ink)]"
                              : "border-[var(--gb-border)] bg-white text-[var(--gb-ink-muted)]"
                          }`}
                        >
                          Public Update (Resident Visible)
                        </button>
                        <button
                          type="button"
                          onClick={() => setNoteType(ReviewerActionType.INTERNAL_NOTE)}
                          className={`flex-1 rounded-[var(--gb-radius-pill)] border px-3 py-1.5 text-xs font-semibold ${
                            noteType === ReviewerActionType.INTERNAL_NOTE
                              ? "border-[var(--gb-ink)] bg-[var(--gb-ink)] text-white"
                              : "border-[var(--gb-border)] bg-white text-[var(--gb-ink-muted)]"
                          }`}
                        >
                          Internal Note (Reviewers Only)
                        </button>
                      </div>
                      <Textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Write a public resident update or internal audit note..."
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        isLoading={noteSubmitting}
                        disabled={noteText.trim().length < 3}
                      >
                        <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                        Post Note
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status & Activity Audit History</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <IssueStatusTimeline history={detail.statusHistory} />

                    {detail.internalActivities && detail.internalActivities.length > 0 ? (
                      <div className="border-t border-[var(--gb-border)] pt-4">
                        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                          Reviewer Activity Log
                        </h3>
                        <ul className="space-y-2.5">
                          {detail.internalActivities.map((act) => (
                            <li
                              key={act.id}
                              className="rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-[var(--gb-surface)] p-3 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge
                                  tone={
                                    act.actionType === ReviewerActionType.INTERNAL_NOTE
                                      ? "warning"
                                      : "neutral"
                                  }
                                >
                                  {act.actionType}
                                </Badge>
                                <span className="font-mono text-[11px] text-[var(--gb-ink-muted)]">
                                  {act.reviewerName} · {new Date(act.createdAt).toLocaleString()}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[var(--gb-ink-secondary)]">{act.summary}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </FadeIn>
    </GreenBlockPageShell>
  );
}

"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AttachmentKind, type IssueCategoryDto, type IssueDetailDto } from "@greenblock/shared";
import { ArrowRight, CheckCircle2, Send } from "lucide-react";
import {
  CategoryIllustration,
  getCategoryVisualTheme,
} from "@/components/issues/category-illustration";
import { MediaUploader } from "@/components/issues/media-uploader";
import { extractSessionUser, GreenBlockPageShell } from "@/components/layout/greenblock-shell";
import { ReportSectionTabs } from "@/components/layout/report-section-tabs";
import {
  IssueLocationPicker,
  type SelectedLocationValue,
} from "@/components/maps/issue-location-picker";
import { FadeIn } from "@/components/motion/motion-primitives";
import { Badge } from "@/components/ui/badge";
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
import { createEnvironmentalIssue, fetchIssueCategories } from "@/lib/issues-api";
import type { UploadedMediaItem } from "@/lib/media-upload";
import { cn } from "@/lib/utils";

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `gb-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function ReportIssueWorkflow() {
  const searchParams = useSearchParams();
  const initialCategoryId = searchParams.get("category") ?? "";

  const { data: sessionData, isPending: sessionLoading } = authClient.useSession();
  const user = extractSessionUser(sessionData);

  const [categories, setCategories] = useState<IssueCategoryDto[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [description, setDescription] = useState("");
  const [descriptionTouched, setDescriptionTouched] = useState(false);
  const [attachments, setAttachments] = useState<UploadedMediaItem[]>([]);
  const [location, setLocation] = useState<SelectedLocationValue | null>(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState<string>(generateIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedIssue, setSubmittedIssue] = useState<IssueDetailDto | null>(null);

  const retryLoadCategories = () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    setReloadTick((t) => t + 1);
  };

  useEffect(() => {
    let cancelled = false;
    fetchIssueCategories()
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        if (initialCategoryId && data.some((c) => c.id === initialCategoryId)) {
          setCategoryId(initialCategoryId);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setCategoriesError(
            err instanceof Error ? err.message : "Failed to load issue categories.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCategoriesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialCategoryId, reloadTick]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId) ?? null,
    [categories, categoryId],
  );

  const descriptionTrimmed = description.trim();
  const categoryError =
    submitAttempted && !categoryId ? "Please select an environmental issue category." : null;
  const descriptionError =
    (descriptionTouched || submitAttempted) && descriptionTrimmed.length < 20
      ? "Please provide at least 20 characters describing what happened, where it is, and how it affects the area."
      : null;
  const photosError =
    submitAttempted && attachments.length < 1
      ? "Please capture at least 1 supporting photograph."
      : null;
  const locationError = submitAttempted
    ? !location
      ? "Please detect or place the issue location on the map."
      : !locationConfirmed
        ? "Please click 'Confirm Location' to verify the pinned coordinates."
        : null
    : null;

  const isFormValid =
    Boolean(categoryId) &&
    descriptionTrimmed.length >= 20 &&
    attachments.length >= 1 &&
    Boolean(location) &&
    locationConfirmed;

  const handleSubmit = async () => {
    setSubmitAttempted(true);
    setDescriptionTouched(true);
    if (!location || !isFormValid) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await createEnvironmentalIssue(
        {
          categoryId,
          description: descriptionTrimmed,
          location: {
            latitude: location.latitude,
            longitude: location.longitude,
            ...(location.accuracyMeters !== undefined
              ? { accuracyMeters: location.accuracyMeters }
              : {}),
            locationSource: location.locationSource,
            ...(location.formattedAddress?.trim()
              ? { formattedAddress: location.formattedAddress.trim() }
              : {}),
            ...(location.street ? { street: location.street } : {}),
            ...(location.neighborhood ? { neighborhood: location.neighborhood } : {}),
            ...(location.city ? { city: location.city } : {}),
            ...(location.postalCode ? { postalCode: location.postalCode } : {}),
            ...(location.countryCode ? { countryCode: location.countryCode } : {}),
            ...(location.geocodingProvider
              ? { geocodingProvider: location.geocodingProvider }
              : {}),
            wasManuallyAdjusted: location.wasManuallyAdjusted,
          },
          attachmentIds: attachments.map((item) => item.id),
        },
        idempotencyKey,
      );
      setSubmittedIssue(created);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit environmental report.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForNewReport = () => {
    setSubmittedIssue(null);
    setCategoryId("");
    setDescription("");
    setDescriptionTouched(false);
    setAttachments([]);
    setLocation(null);
    setLocationConfirmed(false);
    setSubmitAttempted(false);
    setSubmitError(null);
    setIdempotencyKey(generateIdempotencyKey());
  };

  if (sessionLoading) {
    return <LoadingPanel label="Checking authentication session" />;
  }

  if (!user) {
    return (
      <EmptyState
        title="Sign in required to submit a report"
        description="Sign in or create a resident account so your environmental complaint receives a tracking ID and reviewer updates."
        action={
          <Link href="/auth?next=%2Freport">
            <Button size="lg">Login to Submit a Report</Button>
          </Link>
        }
      />
    );
  }

  if (submittedIssue) {
    return (
      <div className="space-y-6">
        <SuccessBanner
          title="Environmental report submitted successfully"
          referenceCode={submittedIssue.complaintCode}
          description="Your report, supporting photographs, and confirmed coordinates are now logged for reviewer inspection."
        />

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>{submittedIssue.category.name}</CardTitle>
              <Badge tone="neutral">{submittedIssue.complaintCode}</Badge>
            </div>
            <CardDescription>
              Complaint ID:{" "}
              <span className="font-mono font-semibold">{submittedIssue.complaintCode}</span> ·
              Submitted on {new Date(submittedIssue.submittedAt).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href={`/reports/${submittedIssue.id}`}>
              <Button variant="primary">
                View My Report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Button variant="outline" onClick={resetForNewReport}>
              Submit Another Report
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* 1. Issue Category */}
      <section
        aria-labelledby="section-category-heading"
        className={cn(
          "rounded-[var(--gb-radius-xl)] border p-5 sm:p-6",
          categoryError
            ? "border-2 border-[var(--gb-danger-border)] bg-[var(--gb-danger-bg)]/40"
            : "border-emerald-200/90 bg-emerald-50/35",
        )}
      >
        <div className="mb-5">
          <h2
            id="section-category-heading"
            className="text-xl font-bold tracking-[-0.02em] text-[var(--gb-ink)]"
          >
            What environmental issue are you reporting?
          </h2>
          <p className="mt-1 text-sm text-[var(--gb-ink-secondary)]">
            Choose the environmental category that matches what you observed.
          </p>
        </div>

        {categoryError ? (
          <p role="alert" className="mb-4 text-xs font-semibold text-[var(--gb-danger-ink)]">
            {categoryError}
          </p>
        ) : null}

        {categoriesLoading ? (
          <LoadingPanel label="Loading categories" />
        ) : categoriesError ? (
          <ErrorState message={categoriesError} onRetry={retryLoadCategories} />
        ) : (
          <div className="grid auto-rows-fr gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const isSelected = cat.id === categoryId;
              const theme = getCategoryVisualTheme(cat.slug, cat.iconKey);

              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "relative flex h-full flex-col rounded-[var(--gb-radius-lg)] border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring)]",
                    isSelected ? theme.cardSelectedClass : theme.cardBaseClass,
                  )}
                >
                  <div
                    className={cn(
                      "flex h-24 w-full items-center justify-center overflow-hidden rounded-[var(--gb-radius-md)] px-3",
                      theme.illustrationBgClass,
                    )}
                  >
                    <CategoryIllustration
                      slug={cat.slug}
                      iconKey={cat.iconKey}
                      className="h-22 w-full"
                    />
                  </div>

                  {isSelected ? (
                    <span
                      className={cn(
                        "absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs",
                        theme.selectedBadgeClass,
                      )}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Selected
                    </span>
                  ) : null}

                  <span className={cn("mt-3.5 text-base font-bold", theme.titleClass)}>
                    {cat.name}
                  </span>
                  {cat.description ? (
                    <span className="mt-1 text-xs leading-relaxed text-[var(--gb-ink-secondary)]">
                      {cat.description}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Describe the Problem */}
      <section
        aria-labelledby="section-description-heading"
        className="rounded-[var(--gb-radius-xl)] border border-amber-200/90 bg-amber-50/30 p-5 sm:p-6"
      >
        <div className="mb-4">
          <h2
            id="section-description-heading"
            className="text-xl font-bold tracking-[-0.02em] text-[var(--gb-ink)]"
          >
            Describe the environmental issue
          </h2>
          <p className="mt-1 text-sm text-[var(--gb-ink-secondary)]">
            Explain what happened, where it is occurring, and how it impacts people or the
            environment.
          </p>
        </div>

        <div
          className={cn(
            "space-y-2 rounded-[var(--gb-radius-lg)] border bg-white p-4 sm:p-5",
            descriptionError
              ? "border-2 border-[var(--gb-danger-border)]"
              : "border-[var(--gb-border)]",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="issue-description" className="text-base font-bold text-[var(--gb-ink)]">
              Problem Description
            </Label>
            <span className="font-mono text-xs font-medium text-[var(--gb-ink-muted)]">
              {descriptionTrimmed.length}/4000
            </span>
          </div>

          <Textarea
            id="issue-description"
            value={description}
            maxLength={4000}
            hasError={Boolean(descriptionError)}
            onBlur={() => setDescriptionTouched(true)}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, the exact nearby street or landmark, how severe the issue is, and how it affects the surrounding area..."
            className="min-h-[176px] text-base font-medium leading-relaxed text-[var(--gb-ink)]"
          />

          {descriptionError ? (
            <p className="text-xs font-semibold text-[var(--gb-danger-ink)]">{descriptionError}</p>
          ) : (
            <p className="text-xs text-[var(--gb-ink-muted)]">Minimum 20 characters required.</p>
          )}
        </div>
      </section>

      {/* 3. Supporting Photographs */}
      <section
        aria-labelledby="section-photos-heading"
        className="rounded-[var(--gb-radius-xl)] border border-sky-200/90 bg-sky-50/35 p-5 sm:p-6"
      >
        <div className="mb-4">
          <h2
            id="section-photos-heading"
            className="text-xl font-bold tracking-[-0.02em] text-[var(--gb-ink)]"
          >
            Add supporting photographs
          </h2>
          <p className="mt-1 text-sm text-[var(--gb-ink-secondary)]">
            Use your camera to capture up to 5 clear photographs of the environmental issue.
          </p>
        </div>

        <div
          className={cn(
            "rounded-[var(--gb-radius-lg)] border bg-white p-4 sm:p-5",
            photosError ? "border-2 border-[var(--gb-danger-border)]" : "border-[var(--gb-border)]",
          )}
        >
          <MediaUploader
            kind={AttachmentKind.EVIDENCE}
            variant="camera-first"
            items={attachments}
            onChange={setAttachments}
          />
          {photosError ? (
            <p role="alert" className="mt-3 text-xs font-semibold text-[var(--gb-danger-ink)]">
              {photosError}
            </p>
          ) : null}
        </div>
      </section>

      {/* 4. Automatically Detect Location */}
      <section
        aria-labelledby="section-location-heading"
        className="rounded-[var(--gb-radius-xl)] border border-teal-200/90 bg-teal-50/35 p-5 sm:p-6"
      >
        <div className="mb-4">
          <h2
            id="section-location-heading"
            className="text-xl font-bold tracking-[-0.02em] text-[var(--gb-ink)]"
          >
            Where is this issue located?
          </h2>
          <p className="mt-1 text-sm text-[var(--gb-ink-secondary)]">
            Allow GPS detection or drag the map marker to pinpoint the exact location, then confirm.
          </p>
        </div>

        <div
          className={cn(
            "rounded-[var(--gb-radius-lg)] border bg-white p-4 sm:p-5",
            locationError
              ? "border-2 border-[var(--gb-danger-border)]"
              : "border-[var(--gb-border)]",
          )}
        >
          <IssueLocationPicker
            mode="interactive"
            autoDetect
            value={location}
            confirmed={locationConfirmed}
            onChange={setLocation}
            onConfirmChange={setLocationConfirmed}
          />
          {locationError ? (
            <p role="alert" className="mt-3 text-xs font-semibold text-[var(--gb-danger-ink)]">
              {locationError}
            </p>
          ) : null}
        </div>
      </section>

      {/* 5. Review and Submit */}
      <section
        aria-labelledby="section-review-heading"
        className="rounded-[var(--gb-radius-xl)] border-2 border-[var(--gb-primary)]/30 bg-white p-5 shadow-[var(--gb-shadow-sm)] sm:p-6"
      >
        <div className="mb-5">
          <h2
            id="section-review-heading"
            className="text-xl font-bold tracking-[-0.02em] text-[var(--gb-ink)]"
          >
            Review and Submit
          </h2>
          <p className="mt-1 text-sm text-[var(--gb-ink-secondary)]">
            Verify your selected category, description, photographs, and confirmed location before
            submitting.
          </p>
        </div>

        <div className="space-y-5">
          {submitError ? <ErrorState title="Submission failed" message={submitError} /> : null}

          <dl className="grid gap-4 rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                Selected Category
              </dt>
              <dd className="mt-1 font-semibold text-[var(--gb-ink)]">
                {selectedCategory ? selectedCategory.name : "Not selected yet"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                Supporting Photographs
              </dt>
              <dd className="mt-1 font-semibold text-[var(--gb-ink)]">
                {attachments.length > 0
                  ? `${attachments.length} photograph${attachments.length === 1 ? "" : "s"} attached`
                  : "No photographs captured yet"}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                Problem Description
              </dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[var(--gb-ink-secondary)]">
                {descriptionTrimmed || "Not entered yet"}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gb-ink-muted)]">
                Confirmed Location
              </dt>
              <dd className="mt-1 text-xs text-[var(--gb-ink-secondary)]">
                {location ? (
                  <span>
                    <span className="font-mono font-semibold text-[var(--gb-ink)]">
                      {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                    </span>
                    {location.formattedAddress ? ` — ${location.formattedAddress}` : ""}
                    {" · "}
                    <strong
                      className={
                        locationConfirmed
                          ? "text-[var(--gb-success-ink)]"
                          : "text-[var(--gb-warning-ink)]"
                      }
                    >
                      {locationConfirmed ? "Confirmed" : "Awaiting confirmation"}
                    </strong>
                  </span>
                ) : (
                  "Location not detected or pinned yet"
                )}
              </dd>
            </div>
          </dl>

          {attachments.length > 0 ? (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="overflow-hidden rounded-[var(--gb-radius-md)] border border-[var(--gb-border)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={att.readUrl}
                    alt={att.localName}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--gb-border)] pt-4">
            <p className="text-xs text-[var(--gb-ink-muted)]">
              {submitAttempted && !isFormValid ? (
                <span className="font-semibold text-[var(--gb-danger-ink)]">
                  Please fix the highlighted mandatory fields above before submitting.
                </span>
              ) : (
                "Protected against duplicate submission."
              )}
            </p>
            <Button
              type="button"
              variant="primary"
              size="lg"
              isLoading={submitting}
              onClick={handleSubmit}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Environmental Report
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ReportIssuePage() {
  return (
    <GreenBlockPageShell title="Report">
      <FadeIn className="mx-auto w-full max-w-5xl">
        <ReportSectionTabs activeTab="submit" />
        <Suspense fallback={<LoadingPanel label="Loading issue reporting form" />}>
          <ReportIssueWorkflow />
        </Suspense>
      </FadeIn>
    </GreenBlockPageShell>
  );
}

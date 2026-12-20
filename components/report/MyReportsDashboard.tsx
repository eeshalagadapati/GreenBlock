"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";

interface ReportRecord {
  id: string;
  user_id: string;
  issue_category: string;
  description: string;
  severity: "Low" | "Medium" | "High";
  image_urls: string[];
  resolution_image_urls?: string[];
  reopened_image_urls?: string[];
  village: string;
  town: string;
  pincode: string;
  mandal: string;
  district: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  status: string;
  escalation_level?: number;
  escalated_to_higher_authority_at?: string | null;
  last_status_update?: string | null;
  resolved_at?: string | null;
  resolution_cycle?: number;
  created_at: string;
}

interface FeedbackRecord {
  id: string;
  report_id: string;
  resolution_cycle: number;
  rating: number;
  category: string;
  comments: string;
  created_at: string;
}

const FEEDBACK_CATEGORIES = [
  "Quick Resolution",
  "Good Communication",
  "Effective Action",
  "Delayed Resolution",
  "Poor Handling",
] as const;

interface MyReportsDashboardProps {
  onCreateReport: () => void;
}

type FilterTab = "All Reports" | "Under Review" | "Resolved" | "Not Resolved";

function getDaysPending(createdAt: string, resolvedAt?: string | null): number {
  const start = new Date(createdAt).getTime();
  const end = resolvedAt ? new Date(resolvedAt).getTime() : Date.now();
  return Math.max(0, Math.floor((end - start) / (1000 * 60 * 60 * 24)));
}

function getEscalationInfo(days: number, status: string) {
  if (status === "Resolved") {
    return {
      level: 0,
      label: "Resolved",
      badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
      cardAccent: "border-emerald-200",
    };
  }
  if (days >= 10) {
    return {
      level: 3,
      label: "Critical Delay – Escalated to Higher Authority",
      badgeClass: "bg-red-100 text-red-900 border-red-300",
      cardAccent: "border-red-400 ring-1 ring-red-300",
    };
  }
  if (days >= 6) {
    return {
      level: 2,
      label: "Delayed (Day 6–9)",
      badgeClass: "bg-orange-100 text-orange-900 border-orange-300",
      cardAccent: "border-orange-300",
    };
  }
  if (days >= 3) {
    return {
      level: 1,
      label: "Pending Too Long (Day 3–5)",
      badgeClass: "bg-yellow-100 text-yellow-900 border-yellow-300",
      cardAccent: "border-yellow-300",
    };
  }
  return {
    level: 0,
    label: "Normal (Day 0–2)",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    cardAccent: "border-[#172B3A]/10",
  };
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "Resolved":
      return "bg-emerald-100 text-emerald-900";
    case "Under Review":
      return "bg-blue-100 text-blue-900";
    case "Awaiting User Verification":
      return "bg-purple-100 text-purple-900";
    case "Reopened":
      return "bg-orange-100 text-orange-900";
    default:
      return "bg-yellow-100 text-yellow-900";
  }
}

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function MyReportsDashboard({ onCreateReport }: MyReportsDashboardProps) {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>("All Reports");
  const [search, setSearch] = useState("");

  // Verification modal state
  const [verifyTarget, setVerifyTarget] = useState<ReportRecord | null>(null);
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [verifyPreview, setVerifyPreview] = useState<string | null>(null);
  const [verifyCoords, setVerifyCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerifyingSubmit, setIsVerifyingSubmit] = useState(false);

  // Feedback & Details state
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackRecord[]>>({});
  const [feedbackTarget, setFeedbackTarget] = useState<ReportRecord | null>(null);
  const [fbRating, setFbRating] = useState(5);
  const [fbCategory, setFbCategory] = useState<string>(FEEDBACK_CATEGORIES[0]);
  const [fbComments, setFbComments] = useState("");
  const [fbError, setFbError] = useState<string | null>(null);
  const [isFbSubmitting, setIsFbSubmitting] = useState(false);
  const [detailsTarget, setDetailsTarget] = useState<ReportRecord | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please sign in to view your submitted reports.");
        setReports([]);
        setLoading(false);
        return;
      }

      const { data, error: fetchErr } = await supabase
        .from("reports")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchErr) {
        throw new Error(fetchErr.message);
      }

      setReports((data as ReportRecord[]) ?? []);

      const { data: fbData } = await supabase
        .from("report_feedback")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fbData) {
        const grouped: Record<string, FeedbackRecord[]> = {};
        for (const item of fbData as FeedbackRecord[]) {
          if (!grouped[item.report_id]) grouped[item.report_id] = [];
          grouped[item.report_id].push(item);
        }
        setFeedbackMap(grouped);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
    return () => stopCamera();
  }, [fetchReports, stopCamera]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  const counts = useMemo(() => {
    const total = reports.length;
    const resolved = reports.filter((r) => r.status === "Resolved").length;
    const underReview = reports.filter(
      (r) =>
        r.status === "Under Review" ||
        r.status === "Pending Verification" ||
        r.status === "Awaiting User Verification"
    ).length;
    const notResolved = reports.filter((r) => r.status !== "Resolved").length;
    return { total, underReview, resolved, notResolved };
  }, [reports]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filter === "Resolved" && r.status !== "Resolved") return false;
      if (
        filter === "Under Review" &&
        !["Under Review", "Pending Verification", "Awaiting User Verification"].includes(
          r.status
        )
      ) {
        return false;
      }
      if (filter === "Not Resolved" && r.status === "Resolved") return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.id.toLowerCase().includes(q) ||
          r.issue_category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reports, filter, search]);

  const openVerificationModal = async (report: ReportRecord) => {
    setVerifyTarget(report);
    setVerifyFile(null);
    setVerifyPreview(null);
    setVerifyCoords(null);
    setVerifyError(null);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setVerifyCoords({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          });
        },
        () => {},
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        streamRef.current = stream;
        setCameraActive(true);
      } catch {
        setVerifyError(
          "Camera permission denied or unavailable. Please allow camera access to verify resolution."
        );
      }
    }
  };

  const captureVerificationPhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `verify-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        setVerifyFile(file);
        setVerifyPreview(URL.createObjectURL(blob));
        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  const submitVerification = async (resolved: boolean) => {
    if (!verifyTarget || !verifyFile || isVerifyingSubmit) return;
    setIsVerifyingSubmit(true);
    setVerifyError(null);

    try {
      const supabase = createClient();
      const filePath = `${verifyTarget.user_id}/verification-${Date.now()}.jpg`;
      const { error: uploadErr } = await supabase.storage
        .from("report-images")
        .upload(filePath, verifyFile);

      if (uploadErr) {
        throw new Error(`Upload failed: ${uploadErr.message}`);
      }

      const { data: pub } = supabase.storage
        .from("report-images")
        .getPublicUrl(filePath);

      const updatePayload = resolved
        ? {
            status: "Resolved",
            resolved_at: new Date().toISOString(),
            last_status_update: new Date().toISOString(),
            resolution_image_urls: [
              ...(verifyTarget.resolution_image_urls ?? []),
              pub.publicUrl,
            ],
          }
        : {
            status: "Reopened",
            resolution_cycle: (verifyTarget.resolution_cycle ?? 1) + 1,
            last_status_update: new Date().toISOString(),
            reopened_image_urls: [
              ...(verifyTarget.reopened_image_urls ?? []),
              pub.publicUrl,
            ],
          };

      const { error: updateErr } = await supabase
        .from("reports")
        .update(updatePayload)
        .eq("id", verifyTarget.id);

      if (updateErr) {
        throw new Error(`Update failed: ${updateErr.message}`);
      }

      const targetCopy = verifyTarget;
      stopCamera();
      setVerifyTarget(null);
      await fetchReports();

      if (resolved) {
        setFeedbackTarget(targetCopy);
        setFbRating(5);
        setFbCategory(FEEDBACK_CATEGORIES[0]);
        setFbComments("");
        setFbError(null);
      }
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : "Verification failed."
      );
    } finally {
      setIsVerifyingSubmit(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackTarget || isFbSubmitting) return;
    setIsFbSubmitting(true);
    setFbError(null);

    try {
      const supabase = createClient();
      const { error: fbErr } = await supabase.from("report_feedback").insert({
        report_id: feedbackTarget.id,
        user_id: feedbackTarget.user_id,
        resolution_cycle: feedbackTarget.resolution_cycle ?? 1,
        rating: fbRating,
        category: fbCategory,
        comments: fbComments.trim(),
      });

      if (fbErr) {
        throw new Error(fbErr.message);
      }

      setFeedbackTarget(null);
      await fetchReports();
    } catch (err) {
      setFbError(
        err instanceof Error ? err.message : "Failed to submit feedback."
      );
    } finally {
      setIsFbSubmitting(false);
    }
  };

  const distanceMeters =
    verifyTarget?.latitude != null &&
    verifyTarget?.longitude != null &&
    verifyCoords
      ? haversineMeters(
          verifyTarget.latitude,
          verifyTarget.longitude,
          verifyCoords.lat,
          verifyCoords.lng
        )
      : null;

  return (
    <div className="space-y-6 rounded-3xl bg-[#F7F5EF] p-5 text-[#172B3A] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">My Reports</h2>
          <p className="text-xs text-[#172B3A]/70">
            Track resolution progress, verify fixes, and monitor escalations
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateReport}
          className="rounded-full bg-[#172B3A] px-5 py-2.5 text-xs font-bold text-[#D2ED72] transition hover:bg-[#172B3A]/90"
        >
          + Create Report
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Total Reports Uploaded",
            value: counts.total,
            bg: "bg-white",
          },
          {
            label: "Under Review",
            value: counts.underReview,
            bg: "bg-blue-50",
          },
          {
            label: "Resolved",
            value: counts.resolved,
            bg: "bg-emerald-50",
          },
          {
            label: "Not Resolved",
            value: counts.notResolved,
            bg: "bg-[#E99A76]/20",
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border border-[#172B3A]/10 ${card.bg} p-4 shadow-sm`}
          >
            <p className="text-2xl font-extrabold text-[#172B3A]">
              {card.value}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#172B3A]/70">
              {card.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              "All Reports",
              "Under Review",
              "Resolved",
              "Not Resolved",
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === tab
                  ? "bg-[#172B3A] text-white"
                  : "bg-white text-[#172B3A]/75 hover:bg-[#D2ED72]/40"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Report ID or category..."
          className="w-full rounded-full border border-[#172B3A]/15 bg-white px-4 py-2 text-xs text-[#172B3A] focus:border-[#172B3A] focus:outline-none sm:w-64"
        />
      </div>

      {loading && (
        <p className="py-8 text-center text-sm font-medium text-[#172B3A]/65">
          Loading your reports...
        </p>
      )}

      {error && (
        <div className="rounded-2xl bg-[#E99A76]/25 p-4 text-xs font-semibold text-[#172B3A]">
          {error}
        </div>
      )}

      {!loading && !error && filteredReports.length === 0 && (
        <div className="rounded-2xl border border-[#172B3A]/10 bg-white p-8 text-center text-sm text-[#172B3A]/70">
          No reports found matching your filter.
        </div>
      )}

      {/* Report Cards */}
      <div className="space-y-4">
        {filteredReports.map((report) => {
          const days = getDaysPending(report.created_at, report.resolved_at);
          const esc = getEscalationInfo(days, report.status);
          const thumb = report.image_urls?.[0];

          return (
            <article
              key={report.id}
              className={`rounded-3xl border bg-white p-5 shadow-sm ${esc.cardAccent}`}
            >
              <div className="flex flex-col gap-4 md:flex-row">
                {thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt={report.issue_category}
                    className="h-40 w-full shrink-0 rounded-2xl object-cover md:w-48"
                  />
                )}

                <div className="flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#172B3A]/55">
                        ID: {report.id.slice(0, 8)}
                      </span>
                      <h3 className="text-base font-extrabold text-[#172B3A]">
                        {report.issue_category}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${getStatusBadgeClass(
                          report.status
                        )}`}
                      >
                        {report.status}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-bold ${esc.badgeClass}`}
                      >
                        {days} {days === 1 ? "day" : "days"} • {esc.label}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#172B3A]/80">
                    {report.description}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#172B3A]/65">
                    <span>
                      📍 {[report.village, report.town, report.district]
                        .filter(Boolean)
                        .join(", ") || "Location recorded"}
                    </span>
                    <span>
                      🗓 Reported:{" "}
                      {new Date(report.created_at).toLocaleString()}
                    </span>
                  </div>

                  {/* Escalation Timeline */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-bold">
                    {[
                      { label: "Submitted", active: true },
                      { label: "Authority Notified", active: true },
                      { label: "Escalation L1 (3d+)", active: days >= 3 },
                      { label: "Escalation L2 (6d+)", active: days >= 6 },
                      {
                        label: "Higher Authority (10d+)",
                        active: days >= 10,
                      },
                    ].map((stepItem, i) => (
                      <span
                        key={stepItem.label}
                        className={`rounded-full px-2.5 py-0.5 ${
                          stepItem.active
                            ? days >= 10 && i === 4
                              ? "bg-red-600 text-white"
                              : "bg-[#172B3A] text-[#D2ED72]"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {stepItem.label}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {report.status === "Awaiting User Verification" ? (
                      <button
                        type="button"
                        onClick={() => openVerificationModal(report)}
                        className="rounded-full bg-purple-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-purple-800"
                      >
                        CLOSE ISSUE
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDetailsTarget(report)}
                        className="rounded-full border border-[#172B3A]/20 bg-[#F7F5EF] px-4 py-1.5 text-xs font-bold text-[#172B3A] transition hover:bg-[#D2ED72]/40"
                      >
                        View Details
                      </button>
                    )}

                    {report.status === "Resolved" &&
                      !(feedbackMap[report.id] ?? []).some(
                        (f) =>
                          f.resolution_cycle === (report.resolution_cycle ?? 1)
                      ) && (
                        <button
                          type="button"
                          onClick={() => {
                            setFeedbackTarget(report);
                            setFbRating(5);
                            setFbCategory(FEEDBACK_CATEGORIES[0]);
                            setFbComments("");
                            setFbError(null);
                          }}
                          className="rounded-full bg-[#D2ED72] px-4 py-1.5 text-xs font-bold text-[#172B3A] transition hover:bg-[#D2ED72]/80"
                        >
                          Give Feedback
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Resolution Verification Modal */}
      {verifyTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 text-[#172B3A] shadow-2xl">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-lg font-extrabold">Verify Resolution</h3>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setVerifyTarget(null);
                }}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {distanceMeters !== null && distanceMeters > 200 && (
              <div className="mb-3 rounded-xl bg-amber-100 p-3 text-xs font-semibold text-amber-900">
                ⚠️ Your current GPS is ~{distanceMeters}m away from the original
                report location. Please ensure you are photographing the same
                spot.
              </div>
            )}

            {verifyError && (
              <div className="mb-3 rounded-xl bg-red-100 p-3 text-xs font-semibold text-red-900">
                {verifyError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs font-bold text-[#172B3A]/65">
                  Original Photograph
                </p>
                {verifyTarget.image_urls?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={verifyTarget.image_urls[0]}
                    alt="Original issue"
                    className="h-48 w-full rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-2xl bg-slate-100 text-xs">
                    No original photo
                  </div>
                )}
              </div>

              <div>
                <p className="mb-1 text-xs font-bold text-[#172B3A]/65">
                  New Verification Photograph
                </p>
                {cameraActive ? (
                  <div className="space-y-2">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-48 w-full rounded-2xl bg-black object-cover"
                    />
                    <button
                      type="button"
                      onClick={captureVerificationPhoto}
                      className="w-full rounded-full bg-[#D2ED72] py-2 text-xs font-extrabold text-[#172B3A]"
                    >
                      CAPTURE PHOTO
                    </button>
                  </div>
                ) : verifyPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={verifyPreview}
                    alt="Verification capture"
                    className="h-48 w-full rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-2xl bg-slate-100 text-xs">
                    Camera unavailable
                  </div>
                )}
              </div>
            </div>

            {verifyPreview && (
              <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                <p className="text-sm font-bold text-[#172B3A]">
                  Has this issue been resolved at the reported location?
                </p>
                <div className="flex flex-wrap justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openVerificationModal(verifyTarget)}
                      className="rounded-full border border-[#172B3A]/20 px-4 py-2 text-xs font-bold text-[#172B3A]"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyFile(null);
                        setVerifyPreview(null);
                      }}
                      className="rounded-full border border-rose-200 px-4 py-2 text-xs font-bold text-rose-700"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={isVerifyingSubmit}
                      onClick={() => submitVerification(false)}
                      className="rounded-full bg-[#E99A76] px-5 py-2.5 text-xs font-bold text-[#172B3A] disabled:opacity-50"
                    >
                      NO, ISSUE STILL EXISTS
                    </button>
                    <button
                      type="button"
                      disabled={isVerifyingSubmit}
                      onClick={() => submitVerification(true)}
                      className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                    >
                      YES, ISSUE RESOLVED
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSubmitFeedback}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 text-[#172B3A] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                How was your experience with the issue resolution?
              </h3>
              <button
                type="button"
                onClick={() => setFeedbackTarget(null)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-[#172B3A]/70">
                Rating
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFbRating(star)}
                    className={`text-2xl transition ${
                      star <= fbRating ? "scale-110" : "opacity-30"
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B3A]/70">
                Feedback Category
              </label>
              <select
                value={fbCategory}
                onChange={(e) => setFbCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#172B3A]/15 bg-[#F7F5EF] px-3 py-2 text-xs font-semibold text-[#172B3A]"
              >
                {FEEDBACK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B3A]/70">
                Written Feedback
              </label>
              <textarea
                rows={3}
                value={fbComments}
                onChange={(e) => setFbComments(e.target.value)}
                placeholder="Share your thoughts on the resolution..."
                className="mt-1 w-full rounded-xl border border-[#172B3A]/15 bg-[#F7F5EF] p-3 text-xs text-[#172B3A]"
              />
            </div>

            {fbError && (
              <p className="rounded-xl bg-red-100 p-2.5 text-xs font-semibold text-red-900">
                {fbError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFeedbackTarget(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isFbSubmitting}
                className="rounded-full bg-[#172B3A] px-5 py-2 text-xs font-bold text-[#D2ED72] disabled:opacity-50"
              >
                {isFbSubmitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Details Modal */}
      {detailsTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[85dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl bg-white p-6 text-[#172B3A] shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                {detailsTarget.issue_category}
              </h3>
              <button
                type="button"
                onClick={() => setDetailsTarget(null)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#172B3A]/80">
              {detailsTarget.description}
            </p>
            {(feedbackMap[detailsTarget.id] ?? []).length > 0 && (
              <div className="space-y-2 rounded-2xl bg-[#F7F5EF] p-4">
                <p className="text-xs font-extrabold text-[#172B3A]">
                  Submitted Feedback
                </p>
                {(feedbackMap[detailsTarget.id] ?? []).map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-xl bg-white p-3 text-xs shadow-sm"
                  >
                    <p className="font-bold">
                      {"⭐".repeat(fb.rating)} • {fb.category}
                    </p>
                    {fb.comments && <p className="mt-1">{fb.comments}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

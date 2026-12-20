"use client";

import { useEffect, useRef, useState } from "react";
import { ISSUE_CATEGORIES } from "@/data/report-data";
import { createClient } from "@/utils/supabase/client";
import type {
  IssueCategory,
  IssueSeverity,
  ReportImage,
  ReportLocation,
  SubmittedReport,
} from "@/types/report";

interface ReportIssueModuleProps {
  onBackToDashboard: () => void;
}

const STEPS = [
  "Category",
  "Description",
  "Photos",
  "Location",
  "Review",
] as const;

const EMPTY_LOCATION: ReportLocation = {
  village: "",
  town: "",
  pincode: "",
  mandal: "",
  district: "",
  state: "",
  country: "",
  latitude: null,
  longitude: null,
};

export function ReportIssueModule({
  onBackToDashboard,
}: ReportIssueModuleProps) {
  const [step, setStep] = useState<number>(1);
  const [selectedCategory, setSelectedCategory] =
    useState<IssueCategory | null>(null);
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<IssueSeverity>("Medium");
  const [images, setImages] = useState<ReportImage[]>([]);
  const [location, setLocation] = useState<ReportLocation>(EMPTY_LOCATION);
  const [locationConfirmed, setLocationConfirmed] = useState(false);

  // Camera state & refs
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // GPS state
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] =
    useState<SubmittedReport | null>(null);

  const addValidatedImages = (
    files: File[],
    source: "camera" | "gallery",
    replaceId: string | null
  ) => {
    setUploadError(null);
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const validFiles = files.filter((f) => allowed.includes(f.type));

    if (validFiles.length === 0) {
      setUploadError("Please select valid PNG, JPG, JPEG, or WEBP images.");
      return;
    }

    if (replaceId) {
      const file = validFiles[0];
      const previewUrl = URL.createObjectURL(file);
      setImages((prev) =>
        prev.map((img) => {
          if (img.id === replaceId) {
            URL.revokeObjectURL(img.previewUrl);
            return {
              id: `${source}-${Date.now()}`,
              file,
              previewUrl,
              source,
            };
          }
          return img;
        })
      );
      setReplaceTargetId(null);
      return;
    }

    const remaining = 3 - images.length;
    if (remaining <= 0) {
      setUploadError("Maximum of 3 images allowed per report.");
      return;
    }

    const newImages: ReportImage[] = validFiles
      .slice(0, remaining)
      .map((file, idx) => ({
        id: `${source}-${Date.now()}-${idx}`,
        file,
        previewUrl: URL.createObjectURL(file),
        source,
      }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  const handleOpenCamera = async (targetReplaceId: string | null = null) => {
    setUploadError(null);
    setReplaceTargetId(targetReplaceId);

    if (!targetReplaceId && images.length >= 3) {
      setUploadError("Maximum of 3 images allowed per report.");
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setUploadError(
        "Camera access is unavailable in this browser. Note: camera access requires HTTPS (or localhost for local testing)."
      );
      return;
    }

    // Prevent multiple simultaneous streams
    stopCamera();
    setIsStartingCamera(true);

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
      } catch (innerErr) {
        if (
          innerErr instanceof DOMException &&
          (innerErr.name === "OverconstrainedError" ||
            innerErr.name === "NotFoundError")
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw innerErr;
        }
      }

      streamRef.current = stream;
      setCameraOpen(true);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError") {
        setUploadError(
          "Camera permission denied. Please allow camera access in your browser settings and try again."
        );
      } else if (name === "NotFoundError") {
        setUploadError("No camera detected on this device.");
      } else if (name === "NotReadableError") {
        setUploadError(
          "Camera is currently in use by another application. Close other apps and try again."
        );
      } else if (name === "OverconstrainedError") {
        setUploadError("Requested camera configuration is unavailable.");
      } else if (name === "SecurityError") {
        setUploadError(
          "Camera blocked by browser security. Use localhost for local testing or HTTPS in production."
        );
      } else {
        setUploadError(
          "Unable to access the camera. Ensure camera permissions are enabled."
        );
      }
    } finally {
      setIsStartingCamera(false);
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setUploadError("Failed to capture photo. Please try again.");
          return;
        }
        const file = new File([blob], `capture-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        addValidatedImages([file], "camera", replaceTargetId);
        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((img) => img.id !== id);
    });
  };

  const handleDetectLocation = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setGpsAccuracy(Math.round(accuracy));
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (!res.ok) throw new Error("Reverse geocoding failed");
          const data = await res.json();
          const addr = data.address ?? {};

          setLocation({
            village: addr.village || addr.hamlet || addr.suburb || "",
            town: addr.town || addr.city || addr.municipality || "",
            pincode: addr.postcode || "",
            mandal: addr.county || addr.state_district || "",
            district: addr.state_district || addr.county || "",
            state: addr.state || "",
            country: addr.country || "",
            latitude: Number(latitude.toFixed(6)),
            longitude: Number(longitude.toFixed(6)),
          });
          setLocationConfirmed(false);
        } catch {
          setLocation((prev) => ({
            ...prev,
            latitude: Number(latitude.toFixed(6)),
            longitude: Number(longitude.toFixed(6)),
          }));
          setLocationError(
            "Coordinates detected, but address lookup failed. Please fill in the address fields manually."
          );
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (err) => {
        setIsDetectingLocation(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Please enable GPS access or enter your address manually."
          );
        } else if (err.code === err.TIMEOUT) {
          setLocationError(
            "GPS request timed out. Please move to an open area and try again."
          );
        } else {
          setLocationError(
            "GPS location unavailable. Please try again or enter details manually."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmitReport = async () => {
    if (isSubmitting || !selectedCategory || !description.trim()) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setSubmitError(
          "Please sign in to submit a report. Authenticated Supabase session is required."
        );
        setIsSubmitting(false);
        return;
      }

      const uploadedUrls: string[] = [];
      for (const img of images) {
        const ext = img.file.name.split(".").pop() || "jpg";
        const filePath = `${user.id}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("report-images")
          .upload(filePath, img.file);

        if (uploadErr) {
          throw new Error(
            `Image upload failed: ${uploadErr.message}. Ensure the 'report-images' storage bucket exists.`
          );
        }

        const { data: publicData } = supabase.storage
          .from("report-images")
          .getPublicUrl(filePath);
        uploadedUrls.push(publicData.publicUrl);
      }

      const { data: inserted, error: insertErr } = await supabase
        .from("reports")
        .insert({
          user_id: user.id,
          issue_category: selectedCategory.title,
          description: description.trim(),
          severity,
          image_urls: uploadedUrls,
          village: location.village,
          town: location.town,
          pincode: location.pincode,
          mandal: location.mandal,
          district: location.district,
          state: location.state,
          country: location.country,
          latitude: location.latitude,
          longitude: location.longitude,
          status: "Pending Verification",
        })
        .select("id, issue_category, created_at, status")
        .single();

      if (insertErr) {
        throw new Error(
          `Report submission failed: ${insertErr.message}. Ensure the 'reports' table and RLS policies are applied.`
        );
      }

      setSubmittedReport({
        id: inserted.id,
        issueCategory: inserted.issue_category,
        createdAt: new Date(inserted.created_at).toLocaleString(),
        status: inserted.status,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit report."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedReport) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-[#A8B99A]/30 bg-[#F7F5EF] p-8 text-center text-[#172B3A] shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D2ED72] text-3xl shadow-md">
          ✅
        </div>
        <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#172B3A]">
          Your Voice Matters!
        </h2>
        <p className="mt-2 text-sm text-[#172B3A]/75">
          Your neighbourhood issue has been reported successfully.
        </p>

        <div className="mt-6 space-y-2.5 rounded-2xl border border-[#172B3A]/10 bg-white p-5 text-left text-xs">
          <div className="flex justify-between">
            <span className="font-semibold text-[#172B3A]/60">Report ID</span>
            <span className="font-mono font-bold text-[#172B3A]">
              {submittedReport.id}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-[#172B3A]/60">
              Selected Issue
            </span>
            <span className="font-bold">{submittedReport.issueCategory}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-[#172B3A]/60">
              Submission Date
            </span>
            <span className="font-semibold">{submittedReport.createdAt}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-[#172B3A]/60">Status</span>
            <span className="rounded-full bg-[#D2ED72] px-2.5 py-0.5 font-bold text-[#172B3A]">
              {submittedReport.status}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-[#172B3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#172B3A]/90"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-3xl bg-[#F7F5EF] p-5 text-[#172B3A] sm:p-7">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#172B3A]/60">
            GREENBLOCK • Neighbourhoods, Growing Together.
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#172B3A]">
            Report an Issue
          </h2>
          <p className="text-sm text-[#172B3A]/75">
            Help us make your neighbourhood cleaner and better.
          </p>
        </div>
        <span className="self-start rounded-full bg-[#172B3A] px-3.5 py-1 text-xs font-bold text-[#D2ED72]">
          Step {step} of {STEPS.length}
        </span>
      </div>

      {/* Multi-step Progress Indicator */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const completed = step > num;
          return (
            <div key={label} className="space-y-1.5">
              <div
                className={`h-2 rounded-full transition-all ${
                  active
                    ? "bg-[#172B3A]"
                    : completed
                      ? "bg-[#A8B99A]"
                      : "bg-[#172B3A]/15"
                }`}
              />
              <p
                className={`text-center text-[11px] font-semibold ${
                  active ? "text-[#172B3A]" : "text-[#172B3A]/55"
                }`}
              >
                {label}
              </p>
            </div>
          );
        })}
      </div>

      {/* STEP 1: SELECT ISSUE CATEGORY */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[#172B3A]">
            What&apos;s happening in your neighbourhood?
          </h3>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {ISSUE_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory?.id === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? "border-[#172B3A] bg-[#D2ED72]/45 shadow-md ring-2 ring-[#172B3A]"
                      : "border-[#172B3A]/10 bg-white"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F5EF] text-xl">
                      {cat.icon}
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-[#172B3A] px-2 py-0.5 text-[10px] font-bold text-[#D2ED72]">
                        Selected
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-[#172B3A]">
                    {cat.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#172B3A]/70">
                    {cat.description}
                  </p>
                </button>
              );
            })}
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!selectedCategory}
              onClick={() => setStep(2)}
              className="rounded-full bg-[#172B3A] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#172B3A]/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next: Description →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: ISSUE DESCRIPTION */}
      {step === 2 && (
        <div className="space-y-4 rounded-2xl border border-[#172B3A]/10 bg-white p-5">
          <h3 className="text-lg font-bold text-[#172B3A]">
            Tell us more about the issue.
          </h3>

          <div>
            <textarea
              rows={5}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem you noticed..."
              className="w-full rounded-2xl border border-[#172B3A]/15 bg-[#F7F5EF]/60 p-4 text-sm text-[#172B3A] focus:border-[#172B3A] focus:outline-none"
            />
            <div className="mt-1 flex justify-between text-xs text-[#172B3A]/60">
              <span>Required</span>
              <span>{description.length} / 500 characters</span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#172B3A]/70">
              Severity Level
            </p>
            <div className="flex flex-wrap gap-2.5">
              {(["Low", "Medium", "High"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSeverity(lvl)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    severity === lvl
                      ? lvl === "High"
                        ? "bg-[#E99A76] text-[#172B3A] ring-2 ring-[#172B3A]"
                        : "bg-[#D2ED72] text-[#172B3A] ring-2 ring-[#172B3A]"
                      : "bg-[#F7F5EF] text-[#172B3A]/75 hover:bg-[#A8B99A]/30"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-[#172B3A]/20 px-5 py-2 text-xs font-semibold text-[#172B3A]"
            >
              ← Back
            </button>
            <button
              type="button"
              disabled={!description.trim()}
              onClick={() => setStep(3)}
              className="rounded-full bg-[#172B3A] px-6 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next: Photos →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: CAMERA AND IMAGE UPLOAD */}
      {step === 3 && (
        <div className="space-y-4 rounded-2xl border border-[#172B3A]/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[#172B3A]">
              Show us the problem.
            </h3>
            <span className="text-xs font-semibold text-[#172B3A]/65">
              {images.length} / 3 photos
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleOpenCamera(null)}
              disabled={images.length >= 3 || isStartingCamera}
              className="inline-flex items-center gap-2 rounded-full bg-[#172B3A] px-6 py-2.5 text-xs font-bold tracking-wide text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#172B3A]/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true">📷</span>
              <span>
                {isStartingCamera ? "OPENING CAMERA..." : "OPEN CAMERA"}
              </span>
            </button>
          </div>

          {cameraOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Live Camera Capture"
              className="space-y-3 rounded-2xl border border-[#172B3A]/20 bg-[#172B3A] p-4 text-white shadow-lg"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#D2ED72]">
                  Live Camera Preview
                </span>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-full bg-white/15 px-3 py-1 font-semibold text-white hover:bg-white/25"
                >
                  Close
                </button>
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="max-h-72 w-full rounded-xl bg-black object-cover"
              />
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="rounded-full bg-[#D2ED72] px-6 py-2.5 text-xs font-extrabold text-[#172B3A] shadow-md transition hover:scale-105"
                >
                  CAPTURE PHOTO
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/25"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {uploadError && (
            <p className="rounded-xl bg-[#E99A76]/25 p-3 text-xs font-medium text-[#172B3A]">
              {uploadError}
            </p>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-[#F7F5EF]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewUrl}
                    alt="Issue preview"
                    className="h-40 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenCamera(img.id)}
                      className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#172B3A] shadow-sm hover:bg-[#D2ED72]"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      className="rounded-full bg-[#172B3A]/85 px-3 py-1 text-[11px] font-semibold text-white hover:bg-rose-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setStep(2);
              }}
              className="rounded-full border border-[#172B3A]/20 px-5 py-2 text-xs font-semibold text-[#172B3A]"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setStep(4);
              }}
              className="rounded-full bg-[#172B3A] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Next: Location →
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: AUTOMATIC GPS LOCATION */}
      {step === 4 && (
        <div className="space-y-4 rounded-2xl border border-[#172B3A]/10 bg-white p-5">
          <h3 className="text-lg font-bold text-[#172B3A]">
            Where is the issue located?
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={isDetectingLocation}
              className="inline-flex items-center gap-2 rounded-full bg-[#172B3A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#172B3A]/90 disabled:opacity-60"
            >
              {isDetectingLocation
                ? "Detecting GPS..."
                : "📍 Detect My Current Location"}
            </button>
            {location.latitude !== null && (
              <button
                type="button"
                onClick={handleDetectLocation}
                className="rounded-full border border-[#172B3A]/20 px-4 py-2 text-xs font-semibold text-[#172B3A] hover:bg-[#F7F5EF]"
              >
                ↻ Refresh Location
              </button>
            )}
          </div>

          {gpsAccuracy !== null && (
            <div
              className={`rounded-xl p-3 text-xs font-medium ${
                gpsAccuracy > 100
                  ? "bg-[#E99A76]/25 text-[#172B3A]"
                  : "bg-[#D2ED72]/35 text-[#172B3A]"
              }`}
            >
              GPS Accuracy: <strong>±{gpsAccuracy} metres</strong>
              {gpsAccuracy > 100 &&
                " — Signal is weak; please verify the pin on the map or edit address fields manually."}
            </div>
          )}

          {locationError && (
            <p className="rounded-xl bg-[#E99A76]/25 p-3 text-xs font-medium text-[#172B3A]">
              {locationError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ["village", "Village"],
                ["town", "Town / City"],
                ["pincode", "PIN Code"],
                ["mandal", "Mandal"],
                ["district", "District"],
                ["state", "State"],
                ["country", "Country"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-[11px] font-bold text-[#172B3A]/70">
                  {label}
                </label>
                <input
                  type="text"
                  value={location[field]}
                  onChange={(e) =>
                    setLocation((prev) => ({
                      ...prev,
                      [field]: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#172B3A]/15 bg-[#F7F5EF]/60 px-3 py-2 text-xs text-[#172B3A] focus:border-[#172B3A] focus:outline-none"
                />
              </div>
            ))}
            <div>
              <label className="block text-[11px] font-bold text-[#172B3A]/70">
                Latitude
              </label>
              <input
                type="text"
                readOnly
                value={location.latitude ?? ""}
                placeholder="Auto-detected"
                className="mt-1 w-full rounded-xl border border-[#172B3A]/10 bg-slate-50 px-3 py-2 text-xs text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#172B3A]/70">
                Longitude
              </label>
              <input
                type="text"
                readOnly
                value={location.longitude ?? ""}
                placeholder="Auto-detected"
                className="mt-1 w-full rounded-xl border border-[#172B3A]/10 bg-slate-50 px-3 py-2 text-xs text-[#172B3A]"
              />
            </div>
          </div>

          {location.latitude !== null && location.longitude !== null && (
            <div className="space-y-2">
              <iframe
                title="Detected Location Map"
                className="h-52 w-full rounded-2xl border border-[#172B3A]/15"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                  location.longitude - 0.005
                }%2C${location.latitude - 0.005}%2C${
                  location.longitude + 0.005
                }%2C${location.latitude + 0.005}&layer=mapnik&marker=${
                  location.latitude
                }%2C${location.longitude}`}
              />
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#172B3A]">
                <input
                  type="checkbox"
                  checked={locationConfirmed}
                  onChange={(e) => setLocationConfirmed(e.target.checked)}
                  className="h-4 w-4 accent-[#172B3A]"
                />
                <span>I confirm this detected location is accurate</span>
              </label>
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-full border border-[#172B3A]/20 px-5 py-2 text-xs font-semibold text-[#172B3A]"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="rounded-full bg-[#172B3A] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Next: Review →
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: REVIEW REPORT */}
      {step === 5 && (
        <div className="space-y-5 rounded-2xl border border-[#172B3A]/10 bg-white p-5">
          <h3 className="text-lg font-bold text-[#172B3A]">
            Review Your Report
          </h3>

          {/* A. Captured Image */}
          {images.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#172B3A]/60">
                Captured Photograph{images.length > 1 ? `s (${images.length})` : ""}
              </p>
              <div className="overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-[#F7F5EF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[0].previewUrl}
                  alt="Captured issue"
                  className="h-64 w-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {images.slice(1).map((img) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={img.id}
                      src={img.previewUrl}
                      alt="Additional captured issue"
                      className="h-20 w-24 rounded-xl border border-[#172B3A]/10 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* B. Issue Details */}
          <div className="space-y-3 rounded-2xl bg-[#F7F5EF] p-4 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-bold text-[#172B3A]/60">Issue Category</p>
                <p className="text-sm font-bold text-[#172B3A]">
                  {selectedCategory?.icon} {selectedCategory?.title}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#172B3A]/60">Severity</p>
                <span className="inline-block rounded-full bg-[#D2ED72] px-3 py-0.5 font-bold text-[#172B3A]">
                  {severity}
                </span>
              </div>
            </div>

            <div>
              <p className="font-bold text-[#172B3A]/60">Description</p>
              <p className="mt-0.5 text-sm text-[#172B3A]">{description}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div>
                <p className="font-bold text-[#172B3A]/60">Village & Town</p>
                <p>
                  {location.village || "—"}, {location.town || "—"}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#172B3A]/60">Mandal & District</p>
                <p>
                  {location.mandal || "—"}, {location.district || "—"}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#172B3A]/60">State & PIN</p>
                <p>
                  {location.state || "—"} {location.pincode}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#172B3A]/60">Country</p>
                <p>{location.country || "—"}</p>
              </div>
              <div>
                <p className="font-bold text-[#172B3A]/60">Coordinates</p>
                <p>
                  {location.latitude ?? "—"}, {location.longitude ?? "—"}
                </p>
              </div>
            </div>
          </div>

          {submitError && (
            <p className="rounded-xl bg-[#E99A76]/30 p-3 text-xs font-semibold text-[#172B3A]">
              {submitError}
            </p>
          )}

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-[#172B3A]/20 px-5 py-2 text-xs font-semibold text-[#172B3A]"
            >
              Edit Report
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitReport}
              className="rounded-full bg-[#172B3A] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#172B3A]/90 disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

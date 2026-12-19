"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { AttachmentKind, MAX_ATTACHMENTS_PER_REPORT } from "@greenblock/shared";
import { Camera, Expand, ImagePlus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  deleteUnattachedMedia,
  type UploadedMediaItem,
  uploadImageAttachment,
} from "@/lib/media-upload";

interface UploadingSlot {
  readonly tempId: string;
  readonly name: string;
  readonly progress: number;
  readonly error?: string;
}

export interface MediaUploaderProps {
  kind: AttachmentKind;
  items: readonly UploadedMediaItem[];
  onChange: (items: UploadedMediaItem[]) => void;
  maxFiles?: number;
  label?: string;
  helperText?: string;
  allowRemoveAttached?: boolean;
  /**
   * "camera-first" (default for resident reporting): shows a single prominent "Open Camera"
   * button (live webcam on desktop, native camera on mobile, graceful fallback on error).
   * "reviewer-proof": also shows a file-picker button for field cleanup photos.
   */
  variant?: "camera-first" | "reviewer-proof";
}

function isLikelyMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
}

export function MediaUploader({
  kind,
  items,
  onChange,
  maxFiles = MAX_ATTACHMENTS_PER_REPORT,
  label,
  helperText = "Capture up to 5 clear photographs (JPEG, PNG, or WebP, max 10 MB each).",
  allowRemoveAttached = true,
  variant = "camera-first",
}: MediaUploaderProps) {
  const cameraCaptureInputRef = useRef<HTMLInputElement | null>(null);
  const fallbackFileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<UploadedMediaItem | null>(null);
  const [uploading, setUploading] = useState<UploadingSlot[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const remainingSlots = Math.max(0, maxFiles - items.length - uploading.length);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive]);

  const uploadSelectedFiles = async (files: File[]) => {
    setGlobalError(null);

    if (files.length > remainingSlots) {
      setGlobalError(
        `You can attach up to ${maxFiles} photos total (${remainingSlots} slot${
          remainingSlots === 1 ? "" : "s"
        } remaining).`,
      );
      return;
    }

    let currentItems = [...items];

    for (const file of files) {
      const tempId = `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setUploading((prev) => [...prev, { tempId, name: file.name, progress: 0 }]);

      try {
        const uploaded = await uploadImageAttachment(file, kind, (progress) => {
          setUploading((prev) =>
            prev.map((slot) => (slot.tempId === tempId ? { ...slot, progress } : slot)),
          );
        });
        currentItems = [...currentItems, uploaded];
        onChange(currentItems);
        setUploading((prev) => prev.filter((slot) => slot.tempId !== tempId));
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        setUploading((prev) =>
          prev.map((slot) =>
            slot.tempId === tempId ? { ...slot, error: message, progress: 0 } : slot,
          ),
        );
      }
    }
  };

  const handleFileInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    event.target.value = "";
    await uploadSelectedFiles(files);
  };

  const handleOpenCamera = async () => {
    setCameraError(null);
    setGlobalError(null);

    if (remainingSlots <= 0) {
      setGlobalError(`Maximum of ${maxFiles} photographs reached.`);
      return;
    }

    if (isLikelyMobileDevice()) {
      cameraCaptureInputRef.current?.click();
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      setCameraError(
        "Live camera access is unavailable in this browser. You can capture or select a photo from your device below.",
      );
      return;
    }

    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch (error: unknown) {
      const errName = error instanceof Error ? error.name : "";
      if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        setCameraError(
          "Camera permission was denied. Click the camera/lock icon in your browser address bar to allow camera access, then try Open Camera again.",
        );
      } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        setCameraError(
          "No active camera was detected on this device. You can select a photograph from your device instead.",
        );
      } else {
        setCameraError(
          "Unable to start the camera right now. Allow camera access or select a photograph from your device instead.",
        );
      }
    } finally {
      setCameraStarting(false);
    }
  };

  const handleCaptureFrame = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError("Camera feed is still initializing. Please wait a moment and capture again.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCameraError("Unable to capture image frame from camera.");
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.9),
    );
    if (!blob) {
      setCameraError("Could not encode captured photograph.");
      return;
    }

    const filename = `capture-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`;
    const file = new File([blob], filename, { type: "image/jpeg" });
    await uploadSelectedFiles([file]);

    if (remainingSlots <= 1) {
      stopCameraStream();
    }
  };

  const handleRemoveUploaded = async (id: string) => {
    setGlobalError(null);
    setRemovingId(id);
    try {
      await deleteUnattachedMedia(id);
      onChange(items.filter((item) => item.id !== id));
    } catch (error: unknown) {
      setGlobalError(error instanceof Error ? error.message : "Could not remove photograph.");
    } finally {
      setRemovingId(null);
    }
  };

  const dismissFailedSlot = (tempId: string) => {
    setUploading((prev) => prev.filter((slot) => slot.tempId !== tempId));
  };

  return (
    <div className="space-y-4">
      {label ? (
        <div>
          <p className="text-sm font-semibold text-[var(--gb-ink)]">{label}</p>
          <p className="mt-0.5 text-xs text-[var(--gb-ink-muted)]">{helperText}</p>
        </div>
      ) : (
        <p className="text-xs text-[var(--gb-ink-muted)]">{helperText}</p>
      )}

      {/* Hidden native inputs */}
      <input
        ref={cameraCaptureInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Capture photo using device camera"
      />
      <input
        ref={fallbackFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Select photo from device"
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="primary"
          size="md"
          isLoading={cameraStarting}
          disabled={remainingSlots <= 0 || cameraActive}
          onClick={handleOpenCamera}
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          Open Camera
        </Button>

        {variant === "reviewer-proof" ? (
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={remainingSlots <= 0}
            onClick={() => fallbackFileInputRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Upload Proof Photo
          </Button>
        ) : null}

        <span className="font-mono text-xs text-[var(--gb-ink-muted)]">
          {items.length} / {maxFiles} photos captured
        </span>
      </div>

      {/* Live Desktop Webcam Viewfinder */}
      {cameraActive ? (
        <div className="overflow-hidden rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-[var(--gb-shell)]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="aspect-video w-full max-h-[340px] bg-black object-cover"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--gb-shell)] px-4 py-3 text-white">
            <span className="text-xs text-[var(--gb-ink-muted-on-dark)]">
              Frame the environmental issue clearly, then click Capture Photo.
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="accent"
                size="sm"
                disabled={remainingSlots <= 0}
                onClick={handleCaptureFrame}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Capture Photo
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={stopCameraStream}
                className="text-white hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Close Camera
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Camera Permission / Device Unavailable Notice with Graceful Fallback */}
      {cameraError ? (
        <div
          role="alert"
          className="space-y-2 rounded-[var(--gb-radius-md)] border border-[var(--gb-warning-border)] bg-[var(--gb-warning-bg)] px-4 py-3 text-xs text-[var(--gb-warning-ink)]"
        >
          <p className="font-medium leading-relaxed">{cameraError}</p>
          <button
            type="button"
            onClick={() => fallbackFileInputRef.current?.click()}
            className="font-semibold underline hover:opacity-80"
          >
            Select a photograph from this device instead
          </button>
        </div>
      ) : null}

      {globalError ? (
        <div
          role="alert"
          className="rounded-[var(--gb-radius-md)] border border-[var(--gb-danger-border)] bg-[var(--gb-danger-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--gb-danger-ink)]"
        >
          {globalError}
        </div>
      ) : null}

      {uploading.length > 0 ? (
        <div className="space-y-2">
          {uploading.map((slot) => (
            <div
              key={slot.tempId}
              className="rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-[var(--gb-surface-card)] px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-[var(--gb-ink)]">{slot.name}</span>
                {slot.error ? (
                  <button
                    type="button"
                    onClick={() => dismissFailedSlot(slot.tempId)}
                    className="font-semibold text-[var(--gb-danger-ink)] underline"
                  >
                    Dismiss
                  </button>
                ) : (
                  <span className="font-mono text-[var(--gb-ink-muted)]">{slot.progress}%</span>
                )}
              </div>
              {slot.error ? (
                <p className="mt-1 text-xs text-[var(--gb-danger-ink)]">{slot.error}</p>
              ) : (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--gb-surface-subtle)]">
                  <div
                    className="h-full bg-[var(--gb-primary)] transition-all duration-150"
                    style={{ width: `${slot.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-[var(--gb-surface-card)]"
            >
              <button
                type="button"
                onClick={() => setPreviewItem(item)}
                aria-label={`Preview ${item.localName}`}
                className="relative block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.readUrl}
                  alt={item.localName}
                  className="aspect-[4/3] w-full object-cover"
                />
                <span className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white opacity-90">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[var(--gb-ink)]">
                    {item.localName}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--gb-ink-muted)]">
                    {(item.byteSize / 1024).toFixed(0)} KB
                  </p>
                </div>
                {allowRemoveAttached ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={removingId === item.id}
                    onClick={() => handleRemoveUploaded(item.id)}
                    aria-label={`Remove ${item.localName}`}
                    className="h-8 w-8 text-[var(--gb-danger-ink)] hover:bg-[var(--gb-danger-bg)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <Dialog open={previewItem !== null} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>{previewItem?.localName ?? "Photograph Preview"}</DialogTitle>
          <DialogDescription>
            {previewItem ? `${(previewItem.byteSize / 1024).toFixed(0)} KB` : ""}
          </DialogDescription>
          {previewItem ? (
            <div className="mt-3 overflow-hidden rounded-[var(--gb-radius-md)] border border-[var(--gb-border)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewItem.readUrl}
                alt={previewItem.localName}
                className="max-h-[70vh] w-full object-contain bg-[var(--gb-surface)]"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

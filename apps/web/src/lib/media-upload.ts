import {
  ALLOWED_IMAGE_MIME_TYPES,
  type AllowedImageMimeType,
  AttachmentKind,
  type ConfirmedMediaResponse,
  MAX_IMAGE_SIZE_BYTES,
  type PresignedUploadResponse,
} from "@greenblock/shared";
import { apiRequest } from "./api-client";

export interface UploadedMediaItem extends ConfirmedMediaResponse {
  readonly localName: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as AllowedImageMimeType)) {
    return `"${file.name}" must be a JPEG, PNG, or WebP image.`;
  }
  if (file.size <= 0) {
    return `"${file.name}" is empty.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 10 MB maximum file size.`;
  }
  return null;
}

async function readImageDimensions(file: File): Promise<{ width?: number; height?: number }> {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const dims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error("Image decode failed"));
        img.src = objectUrl;
      });
      return dims;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return {};
  }
}

function uploadFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  contentType: string,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", contentType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`Storage upload failed with HTTP ${xhr.status}.`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error while uploading image to storage."));
    xhr.onabort = () => reject(new Error("Image upload was cancelled."));
    xhr.send(file);
  });
}

export async function uploadImageAttachment(
  file: File,
  kind: AttachmentKind,
  onProgress: (percent: number) => void,
): Promise<UploadedMediaItem> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  onProgress(5);
  const presigned = await apiRequest<PresignedUploadResponse>("/media/presign", {
    method: "POST",
    body: {
      kind,
      mimeType: file.type,
      byteSize: file.size,
      filename: file.name,
    },
  });

  await uploadFileToPresignedUrl(
    presigned.uploadUrl,
    file,
    presigned.requiredHeaders["Content-Type"],
    onProgress,
  );

  const dims = await readImageDimensions(file);
  const confirmed = await apiRequest<ConfirmedMediaResponse>(
    `/media/${presigned.attachmentId}/confirm`,
    {
      method: "POST",
      body: dims,
    },
  );

  return {
    ...confirmed,
    localName: file.name,
  };
}

export async function deleteUnattachedMedia(attachmentId: string): Promise<void> {
  await apiRequest<{ deleted: boolean }>(`/media/${attachmentId}`, {
    method: "DELETE",
  });
}

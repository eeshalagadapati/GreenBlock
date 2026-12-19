import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { AttachmentKind, requestMediaUploadSchema } from "@greenblock/shared";
import { MEDIA_STORAGE_PROVIDER, type MediaStorageProvider } from "./media-storage.interface";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

@Injectable()
export class MediaService {
  constructor(
    @Inject(MEDIA_STORAGE_PROVIDER)
    private readonly storageProvider: MediaStorageProvider,
  ) {}

  buildSafeObjectKey(userId: string, kind: AttachmentKind, mimeType: string): string {
    const extension = MIME_TO_EXT[mimeType];
    if (!extension) {
      throw new BadRequestException("Unsupported image MIME type.");
    }
    const prefix = kind === AttachmentKind.RESOLUTION_PROOF ? "resolutions" : "reports";
    return `${prefix}/${userId}/${randomUUID()}.${extension}`;
  }

  validateUploadRequest(payload: unknown) {
    return requestMediaUploadSchema.parse(payload);
  }

  getProviderName(): string {
    return this.storageProvider.providerName;
  }
}

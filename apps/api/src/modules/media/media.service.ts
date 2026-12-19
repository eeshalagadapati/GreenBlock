import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import {
  ApiErrorCode,
  AttachmentKind,
  type ConfirmMediaUploadInput,
  type ConfirmedMediaResponse,
  MAX_IMAGE_SIZE_BYTES,
  type PresignedUploadResponse,
  type RequestMediaUploadInput,
  requestMediaUploadSchema,
  UserRole,
} from "@greenblock/shared";
import { UploadStatus } from "@prisma/client";
import type { AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { PrismaService } from "../../prisma/prisma.service";
import { MEDIA_STORAGE_PROVIDER, type MediaStorageProvider } from "./media-storage.interface";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const UPLOAD_URL_TTL_SECONDS = 600; // 10 minutes
const READ_URL_TTL_SECONDS = 900; // 15 minutes

@Injectable()
export class MediaService {
  constructor(
    @Inject(MEDIA_STORAGE_PROVIDER)
    private readonly storageProvider: MediaStorageProvider,
    private readonly prisma: PrismaService,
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

  async requestPresignedUpload(
    user: AuthenticatedUser,
    input: RequestMediaUploadInput,
  ): Promise<PresignedUploadResponse> {
    if (input.kind === AttachmentKind.RESOLUTION_PROOF && user.role === UserRole.RESIDENT) {
      throw new ForbiddenException("Only reviewers can upload resolution proof attachments.");
    }

    const objectKey = this.buildSafeObjectKey(user.id, input.kind, input.mimeType);
    const attachment = await this.prisma.issueAttachment.create({
      data: {
        uploadedById: user.id,
        kind: input.kind,
        storageProvider: this.storageProvider.providerName,
        objectKey,
        mimeType: input.mimeType,
        byteSize: input.byteSize,
        uploadStatus: UploadStatus.PENDING,
      },
      select: {
        id: true,
        objectKey: true,
      },
    });

    const presigned = await this.storageProvider.createPresignedUploadUrl({
      objectKey: attachment.objectKey,
      mimeType: input.mimeType,
      byteSize: input.byteSize,
      expiresInSeconds: UPLOAD_URL_TTL_SECONDS,
    });

    return {
      attachmentId: attachment.id,
      objectKey: presigned.objectKey,
      uploadUrl: presigned.uploadUrl,
      expiresAt: presigned.expiresAt,
      requiredHeaders: {
        "Content-Type": input.mimeType,
      },
    };
  }

  async confirmUpload(
    user: AuthenticatedUser,
    attachmentId: string,
    input: ConfirmMediaUploadInput,
  ): Promise<ConfirmedMediaResponse> {
    const attachment = await this.prisma.issueAttachment.findUnique({
      where: { id: attachmentId },
    });

    if (!attachment) {
      throw new NotFoundException("Attachment upload slot not found.");
    }
    if (attachment.uploadedById !== user.id) {
      throw new ForbiddenException("You do not have permission to confirm this attachment.");
    }
    if (attachment.uploadStatus === UploadStatus.CONFIRMED) {
      const readUrl = await this.getSignedReadUrl(attachment.objectKey);
      return {
        id: attachment.id,
        kind: attachment.kind,
        mimeType: attachment.mimeType,
        byteSize: attachment.byteSize,
        width: attachment.width,
        height: attachment.height,
        caption: attachment.caption,
        readUrl,
        createdAt: attachment.createdAt.toISOString(),
      };
    }

    let metadata: { contentLength: number; contentType?: string };
    try {
      metadata = await this.storageProvider.headObject(attachment.objectKey);
    } catch {
      throw new BadRequestException({
        code: ApiErrorCode.MEDIA_UPLOAD_INVALID,
        message: "Uploaded image was not found in object storage.",
      });
    }

    if (metadata.contentLength <= 0 || metadata.contentLength > MAX_IMAGE_SIZE_BYTES) {
      await this.prisma.issueAttachment.update({
        where: { id: attachment.id },
        data: { uploadStatus: UploadStatus.REJECTED },
      });
      throw new BadRequestException({
        code: ApiErrorCode.MEDIA_UPLOAD_INVALID,
        message: "Uploaded image violates the 10 MiB size limit.",
      });
    }

    const updated = await this.prisma.issueAttachment.update({
      where: { id: attachment.id },
      data: {
        uploadStatus: UploadStatus.CONFIRMED,
        byteSize: metadata.contentLength,
        width: input.width ?? null,
        height: input.height ?? null,
        caption: input.caption ?? null,
      },
    });

    const readUrl = await this.getSignedReadUrl(updated.objectKey);
    return {
      id: updated.id,
      kind: updated.kind,
      mimeType: updated.mimeType,
      byteSize: updated.byteSize,
      width: updated.width,
      height: updated.height,
      caption: updated.caption,
      readUrl,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteUnattachedUpload(user: AuthenticatedUser, attachmentId: string): Promise<void> {
    const attachment = await this.prisma.issueAttachment.findUnique({
      where: { id: attachmentId },
    });
    if (!attachment) {
      throw new NotFoundException("Attachment not found.");
    }
    if (attachment.uploadedById !== user.id) {
      throw new ForbiddenException("You do not have permission to delete this attachment.");
    }
    if (attachment.issueId !== null) {
      throw new ConflictException(
        "Attachments already linked to a submitted report cannot be deleted.",
      );
    }

    try {
      await this.storageProvider.deleteObject(attachment.objectKey);
    } catch {
      // Ignore missing storage object cleanup failures if never uploaded.
    }

    await this.prisma.issueAttachment.delete({
      where: { id: attachment.id },
    });
  }

  async getSignedReadUrl(objectKey: string): Promise<string> {
    return this.storageProvider.createPresignedReadUrl(objectKey, READ_URL_TTL_SECONDS);
  }
}

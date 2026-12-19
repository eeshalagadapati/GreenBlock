import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { ApiEnv } from "../../common/config/env.schema";
import type {
  MediaStorageProvider,
  PresignedUploadInput,
  PresignedUploadResult,
} from "./media-storage.interface";

@Injectable()
export class S3MediaStorageProvider implements MediaStorageProvider {
  readonly providerName = "s3";
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(configService: ConfigService<ApiEnv, true>) {
    const endpoint = configService.get("S3_ENDPOINT", { infer: true });
    const region = configService.get("S3_REGION", { infer: true });
    const accessKeyId = configService.get("S3_ACCESS_KEY_ID", { infer: true }) ?? "";
    const secretAccessKey = configService.get("S3_SECRET_ACCESS_KEY", { infer: true }) ?? "";
    const forcePathStyle = configService.get("S3_FORCE_PATH_STYLE", { infer: true });

    this.bucket = configService.get("S3_BUCKET", { infer: true });
    this.client = new S3Client({
      region,
      ...(endpoint ? { endpoint } : {}),
      forcePathStyle,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async createPresignedUploadUrl(input: PresignedUploadInput): Promise<PresignedUploadResult> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: input.objectKey,
      ContentType: input.mimeType,
      ContentLength: input.byteSize,
    });
    const uploadUrl = await getSignedUrl(this.client, command, {
      expiresIn: input.expiresInSeconds,
    });

    return {
      uploadUrl,
      objectKey: input.objectKey,
      expiresAt: new Date(Date.now() + input.expiresInSeconds * 1000).toISOString(),
    };
  }

  async createPresignedReadUrl(objectKey: string, expiresInSeconds: number): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: objectKey,
    });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  async checkConnectivity(): Promise<boolean> {
    await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    return true;
  }
}

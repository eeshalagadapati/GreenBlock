export const MEDIA_STORAGE_PROVIDER = Symbol("MEDIA_STORAGE_PROVIDER");

export interface PresignedUploadInput {
  readonly objectKey: string;
  readonly mimeType: string;
  readonly byteSize: number;
  readonly expiresInSeconds: number;
}

export interface PresignedUploadResult {
  readonly uploadUrl: string;
  readonly objectKey: string;
  readonly expiresAt: string;
}

export interface MediaStorageProvider {
  readonly providerName: string;
  createPresignedUploadUrl(input: PresignedUploadInput): Promise<PresignedUploadResult>;
  createPresignedReadUrl(objectKey: string, expiresInSeconds: number): Promise<string>;
  checkConnectivity(): Promise<boolean>;
}

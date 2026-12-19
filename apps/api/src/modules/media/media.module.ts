import { Module } from "@nestjs/common";
import { MEDIA_STORAGE_PROVIDER } from "./media-storage.interface";
import { MediaService } from "./media.service";
import { S3MediaStorageProvider } from "./s3-media-storage.provider";

@Module({
  providers: [
    S3MediaStorageProvider,
    {
      provide: MEDIA_STORAGE_PROVIDER,
      useExisting: S3MediaStorageProvider,
    },
    MediaService,
  ],
  exports: [MediaService],
})
export class MediaModule {}

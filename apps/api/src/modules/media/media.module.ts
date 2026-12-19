import { Module } from "@nestjs/common";
import { MEDIA_STORAGE_PROVIDER } from "./media-storage.interface";
import { MediaController } from "./media.controller";
import { MediaService } from "./media.service";
import { S3MediaStorageProvider } from "./s3-media-storage.provider";

@Module({
  controllers: [MediaController],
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

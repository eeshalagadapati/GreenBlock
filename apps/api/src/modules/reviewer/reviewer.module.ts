import { Module } from "@nestjs/common";
import { MediaModule } from "../media/media.module";
import { TrackingModule } from "../tracking/tracking.module";
import { ReviewerController } from "./reviewer.controller";
import { ReviewerService } from "./reviewer.service";

@Module({
  imports: [MediaModule, TrackingModule],
  controllers: [ReviewerController],
  providers: [ReviewerService],
  exports: [ReviewerService],
})
export class ReviewerModule {}

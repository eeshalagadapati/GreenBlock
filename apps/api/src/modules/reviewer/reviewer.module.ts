import { Module } from "@nestjs/common";
import { ReviewerController } from "./reviewer.controller";
import { ReviewerService } from "./reviewer.service";

@Module({
  controllers: [ReviewerController],
  providers: [ReviewerService],
  exports: [ReviewerService],
})
export class ReviewerModule {}

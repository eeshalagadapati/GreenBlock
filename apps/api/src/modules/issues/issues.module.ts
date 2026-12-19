import { Module } from "@nestjs/common";
import { LocationsModule } from "../locations/locations.module";
import { MediaModule } from "../media/media.module";
import { TrackingModule } from "../tracking/tracking.module";
import { IssuesController } from "./issues.controller";
import { IssuesService } from "./issues.service";

@Module({
  imports: [LocationsModule, MediaModule, TrackingModule],
  controllers: [IssuesController],
  providers: [IssuesService],
  exports: [IssuesService],
})
export class IssuesModule {}

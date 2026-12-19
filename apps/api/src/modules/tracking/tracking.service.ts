import { Injectable } from "@nestjs/common";
import { ISSUE_STATUS_META, type IssueStatus } from "@greenblock/shared";

@Injectable()
export class TrackingService {
  getStatusMetadata(status: IssueStatus) {
    return ISSUE_STATUS_META[status];
  }
}

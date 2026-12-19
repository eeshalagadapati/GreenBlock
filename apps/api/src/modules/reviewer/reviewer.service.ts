import { BadRequestException, Injectable } from "@nestjs/common";
import { canTransitionIssueStatus, type IssueStatus, UserRole } from "@greenblock/shared";

@Injectable()
export class ReviewerService {
  assertValidTransition(
    fromStatus: IssueStatus,
    toStatus: IssueStatus,
    actorRole: UserRole,
    hasResolutionEvidence: boolean,
  ): void {
    const check = canTransitionIssueStatus(fromStatus, toStatus, actorRole, hasResolutionEvidence);
    if (!check.allowed) {
      throw new BadRequestException(check.reason ?? "Invalid complaint status transition.");
    }
  }
}

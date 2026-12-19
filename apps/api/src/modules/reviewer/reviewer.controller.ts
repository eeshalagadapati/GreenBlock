import { Controller, Get } from "@nestjs/common";
import { UserRole } from "@greenblock/shared";
import {
  CurrentUser,
  type AuthenticatedUser,
} from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";

@Roles(UserRole.REVIEWER, UserRole.ADMIN)
@Controller("reviewer")
export class ReviewerController {
  @Get("session")
  getReviewerCapabilities(@CurrentUser() user: AuthenticatedUser) {
    return {
      success: true,
      data: {
        reviewerId: user.id,
        role: user.role,
        canTriageComplaints: true,
        canMarkResolved: true,
      },
    };
  }
}

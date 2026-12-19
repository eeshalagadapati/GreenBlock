import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from "@nestjs/common";
import {
  type AddReviewerNoteInput,
  addReviewerNoteSchema,
  type IssueListQueryInput,
  issueListQuerySchema,
  type UpdateIssueStatusInput,
  updateIssueStatusSchema,
  UserRole,
} from "@greenblock/shared";
import {
  CurrentUser,
  type AuthenticatedUser,
} from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { ReviewerService } from "./reviewer.service";

@Roles(UserRole.REVIEWER, UserRole.ADMIN)
@Controller("reviewer")
export class ReviewerController {
  constructor(private readonly reviewerService: ReviewerService) {}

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

  @Get("issues")
  async listIssues(@Query(new ZodValidationPipe(issueListQuerySchema)) query: IssueListQueryInput) {
    const result = await this.reviewerService.listIssues(query);
    return {
      success: true,
      data: result,
    };
  }

  @Get("issues/:id")
  async getIssueDetail(@Param("id", ParseUUIDPipe) id: string) {
    const detail = await this.reviewerService.getIssueDetail(id);
    return {
      success: true,
      data: detail,
    };
  }

  @Patch("issues/:id/status")
  async updateStatus(
    @CurrentUser() reviewer: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateIssueStatusSchema)) body: UpdateIssueStatusInput,
  ) {
    const updated = await this.reviewerService.transitionStatus(reviewer, id, body);
    return {
      success: true,
      data: updated,
    };
  }

  @Post("issues/:id/notes")
  async addNote(
    @CurrentUser() reviewer: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(addReviewerNoteSchema)) body: AddReviewerNoteInput,
  ) {
    const updated = await this.reviewerService.addNote(reviewer, id, body);
    return {
      success: true,
      data: updated,
    };
  }
}

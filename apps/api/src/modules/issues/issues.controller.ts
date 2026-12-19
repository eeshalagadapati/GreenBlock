import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import {
  type CreateIssueInput,
  createIssueSchema,
  type IssueListQueryInput,
  issueListQuerySchema,
} from "@greenblock/shared";
import type { Response } from "express";
import {
  CurrentUser,
  type AuthenticatedUser,
} from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { IssuesService } from "./issues.service";

@Controller("issues")
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Public()
  @Get("categories")
  async getCategories() {
    const categories = await this.issuesService.listActiveCategories();
    return {
      success: true,
      data: categories,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createIssue(
    @CurrentUser() user: AuthenticatedUser,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body(new ZodValidationPipe(createIssueSchema)) body: CreateIssueInput,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.issuesService.createIssue(user, body, idempotencyKey);
    if (result.idempotentReplay) {
      response.status(HttpStatus.OK);
    }
    return {
      success: true,
      data: result.issue,
    };
  }

  @Get("mine")
  async listMyIssues(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new ZodValidationPipe(issueListQuerySchema)) query: IssueListQueryInput,
  ) {
    const result = await this.issuesService.listMyIssues(user, query);
    return {
      success: true,
      data: result,
    };
  }

  @Get(":id")
  async getIssueDetail(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    const detail = await this.issuesService.getIssueDetailForUser(user, id);
    return {
      success: true,
      data: detail,
    };
  }
}

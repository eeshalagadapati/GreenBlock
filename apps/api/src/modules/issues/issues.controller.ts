import { Controller, Get } from "@nestjs/common";
import { Public } from "../../common/decorators/public.decorator";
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
}

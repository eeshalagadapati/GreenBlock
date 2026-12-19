import { Controller, Get } from "@nestjs/common";
import {
  CurrentUser,
  type AuthenticatedUser,
} from "../../common/decorators/current-user.decorator";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    const profile = await this.usersService.getProfileById(user.id);
    return {
      success: true,
      data: profile,
    };
  }
}

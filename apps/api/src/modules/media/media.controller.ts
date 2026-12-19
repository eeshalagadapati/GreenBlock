import { Body, Controller, Delete, Param, ParseUUIDPipe, Post } from "@nestjs/common";
import {
  confirmMediaUploadSchema,
  type ConfirmMediaUploadInput,
  requestMediaUploadSchema,
  type RequestMediaUploadInput,
} from "@greenblock/shared";
import {
  CurrentUser,
  type AuthenticatedUser,
} from "../../common/decorators/current-user.decorator";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { MediaService } from "./media.service";

@Controller("media")
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post("presign")
  async requestPresignedUpload(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(requestMediaUploadSchema)) body: RequestMediaUploadInput,
  ) {
    const result = await this.mediaService.requestPresignedUpload(user, body);
    return {
      success: true,
      data: result,
    };
  }

  @Post(":id/confirm")
  async confirmUpload(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(confirmMediaUploadSchema)) body: ConfirmMediaUploadInput,
  ) {
    const confirmed = await this.mediaService.confirmUpload(user, id, body);
    return {
      success: true,
      data: confirmed,
    };
  }

  @Delete(":id")
  async removeUnattached(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    await this.mediaService.deleteUnattachedUpload(user, id);
    return {
      success: true,
      data: { deleted: true },
    };
  }
}

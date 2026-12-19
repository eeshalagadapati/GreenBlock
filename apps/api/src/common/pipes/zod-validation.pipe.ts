import { BadRequestException, type PipeTransform } from "@nestjs/common";
import { ApiErrorCode } from "@greenblock/shared";
import type { ZodType } from "zod";

export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || undefined,
        message: issue.message,
      }));
      throw new BadRequestException({
        code: ApiErrorCode.VALIDATION_ERROR,
        message: "Request validation failed.",
        details,
      });
    }
    return result.data;
  }
}

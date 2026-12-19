import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { ApiErrorCode, type ApiErrorDetail, type ApiErrorResponse } from "@greenblock/shared";
import type { Response } from "express";
import type { RequestWithUser } from "../decorators/current-user.decorator";

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithUser>();
    const requestId = request.requestId ?? "unknown";
    const timestamp = new Date().toISOString();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code: ApiErrorCode = ApiErrorCode.INTERNAL_ERROR;
    let message = "An unexpected error occurred.";
    let details: ApiErrorDetail[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      code = this.mapStatusToErrorCode(status);

      if (typeof exceptionResponse === "string") {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === "object" && exceptionResponse !== null) {
        const payload = exceptionResponse as Record<string, unknown>;
        if (typeof payload["code"] === "string") {
          code = payload["code"] as ApiErrorCode;
        }
        if (Array.isArray(payload["details"])) {
          details = payload["details"] as ApiErrorDetail[];
        }
        if (Array.isArray(payload["message"])) {
          message = "Request validation failed.";
          details = payload["message"].map((item) => ({ message: String(item) }));
        } else if (typeof payload["message"] === "string") {
          message = payload["message"];
        }
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        `Unhandled exception [${requestId}] ${request.method} ${request.url}: ${exception.message}`,
        exception.stack,
      );
    }

    const body: ApiErrorResponse = {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
      meta: {
        requestId,
        timestamp,
      },
    };

    response.status(status).json(body);
  }

  private mapStatusToErrorCode(status: number): ApiErrorCode {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ApiErrorCode.VALIDATION_ERROR;
      case HttpStatus.UNAUTHORIZED:
        return ApiErrorCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ApiErrorCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ApiErrorCode.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return ApiErrorCode.CONFLICT;
      case HttpStatus.TOO_MANY_REQUESTS:
        return ApiErrorCode.RATE_LIMITED;
      case HttpStatus.SERVICE_UNAVAILABLE:
        return ApiErrorCode.SERVICE_UNAVAILABLE;
      default:
        return ApiErrorCode.INTERNAL_ERROR;
    }
  }
}

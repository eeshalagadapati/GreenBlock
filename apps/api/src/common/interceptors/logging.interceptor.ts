import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Observable, tap } from "rxjs";
import type { Response } from "express";
import type { RequestWithUser } from "../decorators/current-user.decorator";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithUser>();
    const response = http.getResponse<Response>();

    const existingId = request.headers["x-request-id"];
    const requestId =
      typeof existingId === "string" && existingId.trim().length > 0 ? existingId : randomUUID();

    request.requestId = requestId;
    response.setHeader("x-request-id", requestId);

    const startedAt = Date.now();
    const { method, originalUrl } = request;

    return next.handle().pipe(
      tap({
        next: () => {
          const durationMs = Date.now() - startedAt;
          this.logger.log(
            `${method} ${originalUrl} ${response.statusCode} ${durationMs}ms [${requestId}]`,
          );
        },
        error: () => {
          const durationMs = Date.now() - startedAt;
          this.logger.warn(`${method} ${originalUrl} failed ${durationMs}ms [${requestId}]`);
        },
      }),
    );
  }
}

import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { UserRole } from "@greenblock/shared";
import type { Request } from "express";

export interface AuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
  readonly sessionId: string;
}

export interface RequestWithUser extends Request {
  user?: AuthenticatedUser;
  requestId?: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser | undefined => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);

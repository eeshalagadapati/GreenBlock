import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { UserRole } from "@greenblock/shared";
import { fromNodeHeaders } from "better-auth/node";
import type { RequestWithUser } from "../decorators/current-user.decorator";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { AuthService } from "../../modules/auth/auth.service";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const session = await this.authService.auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!session) {
      throw new UnauthorizedException("Authentication required.");
    }

    const role = (session.user as { role?: string }).role;
    const resolvedRole =
      role === UserRole.ADMIN || role === UserRole.REVIEWER ? role : UserRole.RESIDENT;

    request.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: resolvedRole,
      sessionId: session.session.id,
    };

    return true;
  }
}

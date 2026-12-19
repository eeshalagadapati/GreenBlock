import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { UserRole } from "@greenblock/shared";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { ApiEnv } from "../../common/config/env.schema";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class AuthService {
  readonly auth: ReturnType<typeof createBetterAuthInstance>;

  constructor(prisma: PrismaService, configService: ConfigService<ApiEnv, true>) {
    this.auth = createBetterAuthInstance(prisma, configService);
  }
}

function createBetterAuthInstance(
  prisma: PrismaService,
  configService: ConfigService<ApiEnv, true>,
) {
  const baseURL = configService.get("BETTER_AUTH_URL", { infer: true });
  const secret = configService.get("BETTER_AUTH_SECRET", { infer: true });
  const configuredOrigins = configService
    .get("CORS_ORIGIN", { infer: true })
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const trustedOrigins = Array.from(
    new Set([...configuredOrigins, "http://localhost:3001", "http://127.0.0.1:3001"]),
  );

  return betterAuth({
    appName: "GreenBlock",
    baseURL,
    basePath: "/api/auth",
    secret,
    trustedOrigins,
    database: prismaAdapter(prisma, {
      provider: "postgresql",
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: true,
          defaultValue: UserRole.RESIDENT,
          input: false,
        },
        neighborhood: {
          type: "string",
          required: false,
          input: true,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh every 24h
      cookieCache: {
        enabled: false,
      },
    },
    advanced: {
      database: {
        generateId: "uuid",
      },
      useSecureCookies: configService.get("NODE_ENV", { infer: true }) === "production",
    },
  });
}

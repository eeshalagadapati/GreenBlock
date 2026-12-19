import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { toNodeHandler } from "better-auth/node";
import express, { type Express } from "express";
import helmet from "helmet";
import { AppModule } from "./app.module";
import type { ApiEnv } from "./common/config/env.schema";
import { AuthService } from "./modules/auth/auth.service";

async function bootstrap(): Promise<void> {
  // Disable Nest's default body parser so Better Auth handles raw streams on /api/auth/*splat.
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const configService = app.get(ConfigService<ApiEnv, true>);
  const authService = app.get(AuthService);

  const corsOrigins = configService
    .get("CORS_ORIGIN", { infer: true })
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(helmet());
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key", "X-Request-Id"],
  });

  const expressApp = app.getHttpAdapter().getInstance() as Express;
  expressApp.all("/api/auth/*splat", toNodeHandler(authService.auth));

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = configService.get("PORT", { infer: true });
  await app.listen(port);
}

void bootstrap();

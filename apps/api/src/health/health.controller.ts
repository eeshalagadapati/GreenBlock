import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";
import { PrismaService } from "../prisma/prisma.service";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  getLiveness() {
    return {
      success: true,
      data: {
        status: "ok",
        service: "greenblock-api",
        version: "0.1.0",
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  @Public()
  @Get("ready")
  async getReadiness() {
    try {
      await this.prisma.ping();
      return {
        success: true,
        data: {
          status: "ready",
          database: "connected",
        },
        meta: {
          timestamp: new Date().toISOString(),
        },
      };
    } catch {
      throw new ServiceUnavailableException("Database readiness check failed.");
    }
  }
}

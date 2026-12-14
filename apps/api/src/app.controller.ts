import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { PrismaClient } from "@prisma/client";
import type Redis from "ioredis";
import type { Kafka } from "kafkajs";
import {
  KAFKA_CLIENT,
  PRISMA_CLIENT,
  REDIS_CLIENT,
} from "./infrastructure/infrastructure.module";

interface HealthStatus {
  status: "ok" | "degraded";
  service: "cricworldz-api";
  dependencies: {
    postgres: "ok" | "unavailable";
    redis: "ok" | "unavailable";
    kafka: "ok" | "unavailable";
  };
}

@Controller()
export class AppController {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(KAFKA_CLIENT) private readonly kafka: Kafka,
    @Inject(PRISMA_CLIENT) private readonly prisma: PrismaClient,
  ) {}

  @Get("health")
  async getHealth(): Promise<HealthStatus> {
    const [postgres, redis, kafka] = await Promise.all([
      this.checkPostgres(),
      this.checkRedis(),
      this.checkKafka(),
    ]);

    const dependencies = { postgres, redis, kafka };
    if (postgres !== "ok" || redis !== "ok" || kafka !== "ok") {
      throw new ServiceUnavailableException({
        status: "degraded",
        service: "cricworldz-api",
        dependencies,
      });
    }

    return {
      status: "ok",
      service: "cricworldz-api",
      dependencies,
    };
  }

  @Get("live")
  getLive(): { status: "ok"; service: "cricworldz-api" } {
    return { status: "ok", service: "cricworldz-api" };
  }

  private async checkPostgres(): Promise<"ok" | "unavailable"> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return "ok";
    } catch {
      return "unavailable";
    }
  }

  private async checkRedis(): Promise<"ok" | "unavailable"> {
    try {
      await this.redis.ping();
      return "ok";
    } catch {
      return "unavailable";
    }
  }

  private async checkKafka(): Promise<"ok" | "unavailable"> {
    try {
      const admin = this.kafka.admin();
      await admin.connect();
      await admin.disconnect();
      return "ok";
    } catch {
      return "unavailable";
    }
  }
}

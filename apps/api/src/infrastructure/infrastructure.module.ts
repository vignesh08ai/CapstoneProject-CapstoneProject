import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaClient } from "@prisma/client";
import Redis from "ioredis";
import { Kafka } from "kafkajs";

export const REDIS_CLIENT = "REDIS_CLIENT";
export const KAFKA_CLIENT = "KAFKA_CLIENT";
export const PRISMA_CLIENT = "PRISMA_CLIENT";

@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new Redis(config.get<string>("REDIS_URL") ?? "redis://localhost:6379"),
    },
    {
      provide: KAFKA_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new Kafka({
          clientId: "cricworldz-api",
          brokers: (config.get<string>("KAFKA_BROKER") ?? "localhost:9092").split(","),
        }),
    },
    {
      provide: PRISMA_CLIENT,
      useFactory: () => new PrismaClient(),
    },
  ],
  exports: [REDIS_CLIENT, KAFKA_CLIENT, PRISMA_CLIENT],
})
export class InfrastructureModule {}


import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import * as request from "supertest";
import { AppController } from "../src/app.controller";
import {
  KAFKA_CLIENT,
  PRISMA_CLIENT,
  REDIS_CLIENT,
} from "../src/infrastructure/infrastructure.module";

describe("App HTTP integration", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: REDIS_CLIENT,
          useValue: { ping: jest.fn().mockResolvedValue("PONG") },
        },
        {
          provide: KAFKA_CLIENT,
          useValue: {
            admin: jest.fn().mockReturnValue({
              connect: jest.fn().mockResolvedValue(undefined),
              disconnect: jest.fn().mockResolvedValue(undefined),
            }),
          },
        },
        {
          provide: PRISMA_CLIENT,
          useValue: { $queryRaw: jest.fn().mockResolvedValue([{ value: 1 }]) },
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("serves liveness over HTTP", async () => {
    await request(app.getHttpServer())
      .get("/api/live")
      .expect(200)
      .expect({
        status: "ok",
        service: "cricworldz-api",
      });
  });

  it("serves readiness over HTTP", async () => {
    await request(app.getHttpServer())
      .get("/api/health")
      .expect(200)
      .expect({
        status: "ok",
        service: "cricworldz-api",
        dependencies: {
          postgres: "ok",
          redis: "ok",
          kafka: "ok",
        },
      });
  });

  it("returns Not Found for an unknown API route", async () => {
    await request(app.getHttpServer()).get("/api/missing-route").expect(404);
  });
});

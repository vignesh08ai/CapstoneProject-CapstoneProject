import { Test, TestingModule } from "@nestjs/testing";
import { AppController } from "../src/app.controller";

describe("AppController", () => {
  let controller: AppController;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: "REDIS_CLIENT",
          useValue: { ping: jest.fn().mockResolvedValue("PONG") },
        },
        {
          provide: "KAFKA_CLIENT",
          useValue: {
            admin: jest.fn().mockReturnValue({
              connect: jest.fn().mockResolvedValue(undefined),
              disconnect: jest.fn().mockResolvedValue(undefined),
            }),
          },
        },
        {
          provide: "PRISMA_CLIENT",
          useValue: { $queryRaw: jest.fn().mockResolvedValue([{ "?column?": 1 }]) },
        },
      ],
    }).compile();

    controller = module.get(AppController);
  });

  it("reports API readiness", async () => {
    await expect(controller.getHealth()).resolves.toEqual({
      status: "ok",
      service: "cricworldz-api",
      dependencies: {
        postgres: "ok",
        redis: "ok",
        kafka: "ok",
      },
    });
  });

  it("reports API liveness", () => {
    expect(controller.getLive()).toEqual({
      status: "ok",
      service: "cricworldz-api",
    });
  });
});


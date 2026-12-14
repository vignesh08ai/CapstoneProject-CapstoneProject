import { Test, TestingModule } from "@nestjs/testing";
import { AppController } from "../src/app.controller";

describe("AppController", () => {
  let controller: AppController;
  const redisPing = jest.fn();
  const postgresQuery = jest.fn();
  const kafkaDisconnect = jest.fn();
  const kafkaConnect = jest.fn();

  beforeAll(async () => {
    redisPing.mockResolvedValue("PONG");
    postgresQuery.mockResolvedValue([{ "?column?": 1 }]);
    kafkaConnect.mockResolvedValue(undefined);
    kafkaDisconnect.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: "REDIS_CLIENT",
          useValue: { ping: redisPing },
        },
        {
          provide: "KAFKA_CLIENT",
          useValue: {
            admin: jest.fn().mockReturnValue({
              connect: kafkaConnect,
              disconnect: kafkaDisconnect,
            }),
          },
        },
        {
          provide: "PRISMA_CLIENT",
          useValue: { $queryRaw: postgresQuery },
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

  it("returns 503 readiness data when Redis is unavailable", async () => {
    redisPing.mockRejectedValueOnce(new Error("Redis unavailable"));

    await expect(controller.getHealth()).rejects.toMatchObject({
      response: {
        status: "degraded",
        service: "cricworldz-api",
        dependencies: {
          postgres: "ok",
          redis: "unavailable",
          kafka: "ok",
        },
      },
      status: 503,
    });
  });
});


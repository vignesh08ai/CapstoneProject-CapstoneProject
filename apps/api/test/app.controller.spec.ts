import { Test, TestingModule } from "@nestjs/testing";
import { AppController } from "../src/app.controller";

describe("AppController", () => {
  let controller: AppController;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    controller = module.get(AppController);
  });

  it("reports API health", () => {
    expect(controller.getHealth()).toEqual({
      status: "ok",
      service: "cricworldz-api",
    });
  });
});


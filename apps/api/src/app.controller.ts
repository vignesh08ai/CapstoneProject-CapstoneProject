import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppController {
  @Get("health")
  getHealth(): { status: "ok"; service: "cricworldz-api" } {
    return { status: "ok", service: "cricworldz-api" };
  }
}


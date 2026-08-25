import { Controller, Get, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { ProvincesService } from "./provinces.service";

@UseGuards(JwtAuthGuard)
@Controller("provinces")
export class ProvincesController {
  constructor(private readonly provincesService: ProvincesService) {}

  @Get()
  findAll() {
    return this.provincesService.findAll();
  }

  @Get("map-stats")
  getMapStats() {
    return this.provincesService.getMapStats();
  }
}


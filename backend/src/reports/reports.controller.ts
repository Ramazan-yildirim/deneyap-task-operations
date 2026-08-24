import { Controller, Get, UseGuards } from "@nestjs/common";
import { Role } from "@deneyap/shared-types";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { ReportsService } from "./reports.service";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR, Role.YETKILI_YONETICI)
@Controller("reports")
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get("dashboard-summary")
  dashboardSummary() {
    return this.reportsService.dashboardSummary();
  }

  @Get("overdue")
  overdue() {
    return this.reportsService.overdueList();
  }

  @Get("by-province")
  byProvince() {
    return this.reportsService.byProvince();
  }

  @Get("by-term")
  byTerm() {
    return this.reportsService.byTerm();
  }
}

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Status as PrismaStatus } from "@prisma/client";
import { DashboardSummaryDto, Status, TaskDto } from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";
import { mapTaskToDto, TASK_INCLUDE } from "../tasks/tasks.mapper";

export interface ProvinceBreakdownRow {
  provinceId: string;
  provinceName: string;
  total: number;
  overdueCount: number;
  completedCount: number;
}

export interface TermBreakdownRow {
  termId: string;
  termName: string;
  total: number;
  overdueCount: number;
  completedCount: number;
}

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getDueSoonDays(): number {
    return Number(this.configService.get<string>("DUE_SOON_DAYS") ?? 3);
  }

  async dashboardSummary(): Promise<DashboardSummaryDto> {
    const grouped = await this.prisma.task.groupBy({
      by: ["status"],
      _count: { _all: true },
    });

    const byStatus: Record<Status, number> = {
      [Status.BEKLIYOR]: 0,
      [Status.DEVAM_EDIYOR]: 0,
      [Status.TAMAMLANDI]: 0,
      [Status.GECIKTI]: 0,
    };
    for (const row of grouped) {
      byStatus[row.status as Status] = row._count._all;
    }

    const totalTasks = Object.values(byStatus).reduce((a, b) => a + b, 0);
    const dueSoonDays = this.getDueSoonDays();
    const dueSoonThreshold = new Date();
    dueSoonThreshold.setDate(dueSoonThreshold.getDate() + dueSoonDays);

    const dueSoonCount = await this.prisma.task.count({
      where: {
        status: { notIn: [PrismaStatus.TAMAMLANDI, PrismaStatus.GECIKTI] },
        dueDate: { gte: new Date(), lte: dueSoonThreshold },
      },
    });

    return {
      totalTasks,
      byStatus,
      overdueCount: byStatus[Status.GECIKTI],
      dueSoonCount,
      completionRate: totalTasks === 0 ? 0 : byStatus[Status.TAMAMLANDI] / totalTasks,
    };
  }

  async overdueList(): Promise<TaskDto[]> {
    const tasks = await this.prisma.task.findMany({
      where: { status: PrismaStatus.GECIKTI },
      include: TASK_INCLUDE,
      orderBy: { dueDate: "asc" },
    });
    const dueSoonDays = this.getDueSoonDays();
    return tasks.map((task) => mapTaskToDto(task, dueSoonDays));
  }

  async byProvince(): Promise<ProvinceBreakdownRow[]> {
    const provinces = await this.prisma.province.findMany({
      include: { tasks: { select: { status: true } } },
      orderBy: { code: "asc" },
    });

    return provinces
      .filter((p) => p.tasks.length > 0)
      .map((p) => ({
        provinceId: p.id,
        provinceName: p.name,
        total: p.tasks.length,
        overdueCount: p.tasks.filter((t) => t.status === Status.GECIKTI).length,
        completedCount: p.tasks.filter((t) => t.status === Status.TAMAMLANDI).length,
      }));
  }

  async byTerm(): Promise<TermBreakdownRow[]> {
    const terms = await this.prisma.term.findMany({
      include: { tasks: { select: { status: true } } },
      orderBy: { startDate: "desc" },
    });

    return terms
      .filter((t) => t.tasks.length > 0)
      .map((t) => ({
        termId: t.id,
        termName: t.name,
        total: t.tasks.length,
        overdueCount: t.tasks.filter((task) => task.status === Status.GECIKTI).length,
        completedCount: t.tasks.filter((task) => task.status === Status.TAMAMLANDI).length,
      }));
  }
}

import { Injectable } from "@nestjs/common";
import { ProvinceDto } from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";

export interface MapStatItem {
  provinceId: string;
  provinceName: string;
  totalTasks: number;
  completedTasks: number;
  delayedTasks: number;
  successRate: number;
}

@Injectable()
export class ProvincesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<ProvinceDto[]> {
    return this.prisma.province.findMany({ orderBy: { code: "asc" } });
  }

  /**
   * Dashboard haritası için her ilin görev istatistiklerini döner.
   * Başarı oranı: (completedTasks / totalTasks) * 100
   * totalTasks = 0 ise successRate = -1 (haritada gri/nötr gösterilir)
   */
  async getMapStats(): Promise<MapStatItem[]> {
    const provinces = await this.prisma.province.findMany({
      orderBy: { code: "asc" },
      include: {
        tasks: {
          select: { status: true },
        },
      },
    });

    return provinces.map((p) => {
      const totalTasks = p.tasks.length;
      const completedTasks = p.tasks.filter((t) => t.status === "TAMAMLANDI").length;
      const delayedTasks = p.tasks.filter((t) => t.status === "GECIKTI").length;
      const successRate =
        totalTasks === 0 ? -1 : Math.round((completedTasks / totalTasks) * 100);

      return {
        provinceId: p.id,
        provinceName: p.name,
        totalTasks,
        completedTasks,
        delayedTasks,
        successRate,
      };
    });
  }
}


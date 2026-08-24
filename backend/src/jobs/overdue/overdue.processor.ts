import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";
import { Status as PrismaStatus } from "@prisma/client";
import { NotificationType } from "@deneyap/shared-types";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../../notifications/notifications.service";
import { OVERDUE_QUEUE } from "./overdue.constants";

/**
 * Saatlik çalışan otomatik gecikme tespiti:
 *  1) Termini geçmiş, tamamlanmamış görevleri GECIKTI'ya çevirir + bildirim üretir.
 *  2) Termine N gün kala, henüz bildirilmemiş görevler için "yaklaşıyor" bildirimi üretir
 *     (dueSoonNotifiedAt ile idempotent — aynı görev için ikinci kez üretilmez).
 * Kullanıcı GECIKTI durumuna manuel geçemez (bkz. UpdateTaskStatusDto) — bu durum sadece
 * burada atanır.
 */
@Processor(OVERDUE_QUEUE)
export class OverdueProcessor extends WorkerHost {
  private readonly logger = new Logger(OverdueProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly configService: ConfigService,
  ) {
    super();
  }

  async process(_job: Job): Promise<{ markedOverdue: number; dueSoonNotified: number }> {
    const markedOverdue = await this.markOverdueTasks();
    const dueSoonNotified = await this.notifyDueSoonTasks();
    this.logger.log(
      `Gecikme taraması tamamlandı: ${markedOverdue} görev gecikti olarak işaretlendi, ${dueSoonNotified} görev için yaklaşıyor bildirimi üretildi.`,
    );
    return { markedOverdue, dueSoonNotified };
  }

  private async markOverdueTasks(): Promise<number> {
    const overdueTasks = await this.prisma.task.findMany({
      where: {
        dueDate: { lt: new Date() },
        status: { notIn: [PrismaStatus.TAMAMLANDI, PrismaStatus.GECIKTI] },
      },
      select: { id: true, title: true, status: true, assigneeId: true },
    });

    for (const task of overdueTasks) {
      await this.prisma.task.update({
        where: { id: task.id },
        data: {
          status: PrismaStatus.GECIKTI,
          updates: {
            create: {
              statusFrom: task.status,
              statusTo: PrismaStatus.GECIKTI,
              note: "Termin geçti, görev otomatik olarak Gecikti olarak işaretlendi.",
            },
          },
        },
      });

      await this.notifications.create({
        userId: task.assigneeId,
        type: NotificationType.TERMIN_GECTI,
        message: `"${task.title}" görevinin termini geçti.`,
        taskId: task.id,
      });
    }

    return overdueTasks.length;
  }

  private async notifyDueSoonTasks(): Promise<number> {
    const dueSoonDays = Number(
      this.configService.get<string>("DUE_SOON_DAYS") ?? 3,
    );
    const threshold = new Date();
    threshold.setDate(threshold.getDate() + dueSoonDays);

    const dueSoonTasks = await this.prisma.task.findMany({
      where: {
        status: { notIn: [PrismaStatus.TAMAMLANDI, PrismaStatus.GECIKTI] },
        dueDate: { gte: new Date(), lte: threshold },
        dueSoonNotifiedAt: null,
      },
      select: { id: true, title: true, assigneeId: true },
    });

    for (const task of dueSoonTasks) {
      await this.prisma.task.update({
        where: { id: task.id },
        data: { dueSoonNotifiedAt: new Date() },
      });

      await this.notifications.create({
        userId: task.assigneeId,
        type: NotificationType.TERMIN_YAKLASIYOR,
        message: `"${task.title}" görevinin termini yaklaşıyor.`,
        taskId: task.id,
      });
    }

    return dueSoonTasks.length;
  }
}

import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";
import { Status as PrismaStatus } from "@prisma/client";
import { NotificationType } from "@deneyap/shared-types";
import { toZonedTime, fromZonedTime } from "date-fns-tz";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../../notifications/notifications.service";
import { MailService } from "../../mail/mail.service";
import { OVERDUE_QUEUE } from "./overdue.constants";

const ISTANBUL_TZ = "Europe/Istanbul";

/**
 * Saatlik çalışan otomatik gecikme tespiti:
 *  1) Termini geçmiş, tamamlanmamış görevleri GECIKTI'ya çevirir + bildirim üretir.
 *  2) Termine N gün kala, henüz bildirilmemiş görevler için "yaklaşıyor" bildirimi üretir
 *     (dueSoonNotifiedAt ile idempotent — aynı görev için ikinci kez üretilmez).
 *  3) "Yaklaşıyor" görevleri için assignee'ye e-posta gönderir.
 * Kullanıcı GECIKTI durumuna manuel geçemez (bkz. UpdateTaskStatusDto) — bu durum sadece
 * burada atanır.
 * Tarih karşılaştırmaları Europe/Istanbul (GMT+3) zaman dilimine göre yapılır.
 */
@Processor(OVERDUE_QUEUE)
export class OverdueProcessor extends WorkerHost {
  private readonly logger = new Logger(OverdueProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly mail: MailService,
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

  /** GMT+3 bazlı şu anki zamanı döner. */
  private nowIstanbul(): Date {
    return toZonedTime(new Date(), ISTANBUL_TZ);
  }

  /** GMT+3 bazlı tarihi UTC'ye çevirir (DB karşılaştırması için). */
  private toUtc(istanbulDate: Date): Date {
    return fromZonedTime(istanbulDate, ISTANBUL_TZ);
  }

  private async markOverdueTasks(): Promise<number> {
    const nowUtc = this.toUtc(this.nowIstanbul());

    const overdueTasks = await this.prisma.task.findMany({
      where: {
        dueDate: { lt: nowUtc },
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
          histories: {
            create: {
              oldStatus: task.status,
              newStatus: PrismaStatus.GECIKTI,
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

    const nowIstanbul = this.nowIstanbul();
    const thresholdIstanbul = new Date(nowIstanbul);
    thresholdIstanbul.setDate(thresholdIstanbul.getDate() + dueSoonDays);

    const nowUtc = this.toUtc(nowIstanbul);
    const thresholdUtc = this.toUtc(thresholdIstanbul);

    const dueSoonTasks = await this.prisma.task.findMany({
      where: {
        status: { notIn: [PrismaStatus.TAMAMLANDI, PrismaStatus.GECIKTI] },
        dueDate: { gte: nowUtc, lte: thresholdUtc },
        dueSoonNotifiedAt: null,
      },
      select: {
        id: true,
        title: true,
        dueDate: true,
        assigneeId: true,
        assignee: { select: { email: true, fullName: true } },
      },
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

      // E-posta bildirimi — mail yapılandırılmamışsa hata fırlatmaz (MailService içinde yakalanır)
      if (task.assignee.email) {
        await this.mail.sendDueSoonAlert(
          task.assignee.email,
          task.title,
          task.dueDate,
          task.assignee.fullName,
        );
      }
    }

    return dueSoonTasks.length;
  }
}

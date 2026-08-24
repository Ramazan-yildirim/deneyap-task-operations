import { Injectable, NotFoundException } from "@nestjs/common";
import { NotificationType as PrismaNotificationType } from "@prisma/client";
import { NotificationDto, NotificationType } from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  message: string;
  taskId?: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateNotificationInput): Promise<void> {
    await this.prisma.notification.create({
      data: { ...input, type: input.type as PrismaNotificationType },
    });
  }

  async findMine(userId: string): Promise<NotificationDto[]> {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return notifications.map((n) => ({
      id: n.id,
      type: n.type as NotificationDto["type"],
      message: n.message,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
      taskId: n.taskId,
    }));
  }

  async unreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({ where: { userId, isRead: false } });
  }

  async markRead(id: string, userId: string): Promise<void> {
    const notification = await this.prisma.notification.findUnique({ where: { id } });
    if (!notification || notification.userId !== userId) {
      throw new NotFoundException("Bildirim bulunamadı.");
    }
    await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }
}

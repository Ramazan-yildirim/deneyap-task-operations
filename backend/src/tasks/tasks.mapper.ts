import { Prisma } from "@prisma/client";
import { Status, TaskDto, TaskUpdateDto } from "@deneyap/shared-types";
import { toUserSummaryDto } from "../users/users.mapper";

export const TASK_INCLUDE = {
  province: true,
  term: true,
  assignee: { include: { province: true } },
  creator: { include: { province: true } },
  feature: {
    include: {
      epic: {
        include: {
          demand: true,
        },
      },
    },
  },
} satisfies Prisma.TaskInclude;

export const TASK_UPDATE_INCLUDE = {
  author: { include: { province: true } },
} satisfies Prisma.TaskUpdateInclude;

export type TaskWithRelations = Prisma.TaskGetPayload<{ include: typeof TASK_INCLUDE }>;
export type TaskUpdateWithRelations = Prisma.TaskUpdateGetPayload<{
  include: typeof TASK_UPDATE_INCLUDE;
}>;

/** Görevi DTO'ya çevirir; termine kalan gün ve "yaklaşıyor" bayrağı burada hesaplanır (tek kaynak). */
export function mapTaskToDto(task: TaskWithRelations, dueSoonDays: number): TaskDto {
  const now = Date.now();
  const daysUntilDue = Math.ceil((task.dueDate.getTime() - now) / (1000 * 60 * 60 * 24));
  const isOpenStatus = task.status !== Status.TAMAMLANDI && task.status !== Status.GECIKTI;
  const isDueSoon = isOpenStatus && daysUntilDue >= 0 && daysUntilDue <= dueSoonDays;

  return {
    id: task.id,
    title: task.title,
    description: task.description,
    province: {
      id: task.province.id,
      code: task.province.code,
      name: task.province.name,
    },
    assignee: toUserSummaryDto(task.assignee),
    creator: toUserSummaryDto(task.creator),
    term: {
      id: task.term.id,
      name: task.term.name,
      startDate: task.term.startDate.toISOString(),
      endDate: task.term.endDate.toISOString(),
      isActive: task.term.isActive,
    },
    priority: task.priority as TaskDto["priority"],
    status: task.status as TaskDto["status"],
    dueDate: task.dueDate.toISOString(),
    completedAt: task.completedAt ? task.completedAt.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    featureId: task.featureId,
    parentId: task.parentId,
    feature: task.feature
      ? {
          id: task.feature.id,
          title: task.feature.title,
          epic: task.feature.epic
            ? {
                id: task.feature.epic.id,
                title: task.feature.epic.title,
                demand: task.feature.epic.demand
                  ? {
                      id: task.feature.epic.demand.id,
                      title: task.feature.epic.demand.title,
                    }
                  : undefined,
              }
            : undefined,
        }
      : null,
    daysUntilDue,
    isDueSoon,
    evidenceUrl: task.evidenceUrl ?? null,
  };
}

export function mapTaskUpdateToDto(update: TaskUpdateWithRelations): TaskUpdateDto {
  return {
    id: update.id,
    taskId: update.taskId,
    author: update.author ? toUserSummaryDto(update.author) : null,
    note: update.note,
    statusFrom: update.statusFrom as TaskUpdateDto["statusFrom"],
    statusTo: update.statusTo as TaskUpdateDto["statusTo"],
    createdAt: update.createdAt.toISOString(),
  };
}

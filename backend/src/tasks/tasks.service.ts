import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  Prisma,
  Priority as PrismaPriority,
  Status as PrismaStatus,
} from "@prisma/client";
import {
  NotificationType,
  PaginatedResponse,
  Role,
  Status,
  TaskDto,
  TaskUpdateDto,
} from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser } from "../common/interfaces/auth-user.interface";
import { NotificationsService } from "../notifications/notifications.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { ReassignTaskDto } from "./dto/reassign-task.dto";
import { UpdateTaskStatusDto } from "./dto/update-task-status.dto";
import { UpdateTaskPriorityDto } from "./dto/update-task-priority.dto";
import { AddTaskNoteDto } from "./dto/add-task-note.dto";
import { QueryTasksDto } from "./dto/query-tasks.dto";
import { BulkCreateTaskDto } from "./dto/bulk-create-task.dto";
import {
  mapTaskToDto,
  mapTaskUpdateToDto,
  TASK_INCLUDE,
  TASK_UPDATE_INCLUDE,
} from "./tasks.mapper";

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly configService: ConfigService,
  ) { }

  private getDueSoonDays(): number {
    return Number(this.configService.get<string>("DUE_SOON_DAYS") ?? 3);
  }

  /**
   * "Hangi satırları görür" sorusu burada çözülür — RolesGuard sadece endpoint erişimine
   * karar verir, satır bazlı görünürlük her zaman bu service katmanındadır.
   */
  private buildScopeWhere(
    user: AuthUser,
    query: QueryTasksDto,
  ): Prisma.TaskWhereInput {
    const base: Prisma.TaskWhereInput = {
      status: query.status as PrismaStatus | undefined,
      priority: query.priority as PrismaPriority | undefined,
      provinceId: query.provinceId,
      assigneeId: query.assigneeId,
      termId: query.termId,
      featureId: query.featureId,
      ...(query.onlyOverdue ? { status: PrismaStatus.GECIKTI } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { description: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    if (user.role === Role.IL_SORUMLUSU) {
      return { ...base, assigneeId: user.id };
    }
    return base;
  }

  private assertCanView(task: { assigneeId: string }, user: AuthUser): void {
    if (user.role === Role.IL_SORUMLUSU && task.assigneeId !== user.id) {
      throw new ForbiddenException("Bu göreve erişim yetkiniz yok.");
    }
  }

  private assertCoordinatorCanUpdateStatus(
    task: { status: PrismaStatus; priority: PrismaPriority },
    user: AuthUser,
  ): void {
    if (user.role !== Role.KOORDINATOR) {
      return;
    }

    const canIntervene =
      task.status === PrismaStatus.GECIKTI ||
      task.priority === PrismaPriority.KRITIK;

    if (!canIntervene) {
      throw new ForbiddenException(
        "Koordinatör yalnızca geciken veya kritik görevlerde durum güncelleyebilir.",
      );
    }
  }

  private assertCoordinatorCanUpdatePriority(
    task: { status: PrismaStatus; priority: PrismaPriority },
    user: AuthUser,
  ): void {
    if (user.role !== Role.KOORDINATOR) {
      return;
    }

    const canIntervene =
      task.status === PrismaStatus.GECIKTI ||
      task.priority === PrismaPriority.KRITIK;

    if (!canIntervene) {
      throw new ForbiddenException(
        "Koordinatör yalnızca geciken veya kritik görevlerde öncelik güncelleyebilir.",
      );
    }
  }

  async create(dto: CreateTaskDto, creator: AuthUser): Promise<TaskDto> {
    const assignee = await this.prisma.user.findUnique({
      where: { id: dto.assigneeId },
    });
    if (!assignee || assignee.role !== Role.IL_SORUMLUSU) {
      throw new BadRequestException(
        "Görev yalnızca İl Sorumlusu rolündeki bir kullanıcıya atanabilir.",
      );
    }

    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        provinceId: dto.provinceId,
        assigneeId: dto.assigneeId,
        creatorId: creator.id,
        termId: dto.termId,
        priority: dto.priority as PrismaPriority | undefined,
        dueDate: new Date(dto.dueDate),
        featureId: dto.featureId,
        parentId: dto.parentId,
        updates: {
          create: {
            authorId: creator.id,
            statusFrom: null,
            statusTo: PrismaStatus.BEKLIYOR,
            note: "Görev oluşturuldu.",
          },
        },
        histories: {
          create: {
            userId: creator.id,
            oldStatus: null,
            newStatus: PrismaStatus.BEKLIYOR,
            note: "Görev oluşturuldu.",
          },
        },
      },
      include: TASK_INCLUDE,
    });

    await this.notifications.create({
      userId: assignee.id,
      type: NotificationType.GOREV_ATANDI,
      message: `"${task.title}" başlıklı yeni bir görev size atandı.`,
      taskId: task.id,
    });

    return mapTaskToDto(task, this.getDueSoonDays());
  }

  /**
   * Toplu Görev Atama: Merkez ekip aynı görevi birden fazla ile tek seferde atar.
   * Her il için o ilin IL_SORUMLUSU rolündeki aktif kullanıcıyı atar.
   */
  async bulkCreate(
    dto: BulkCreateTaskDto,
    creator: AuthUser,
  ): Promise<{ created: number; skipped: string[] }> {
    const skipped: string[] = [];
    let created = 0;

    await this.prisma.$transaction(async (tx) => {
      for (const provinceId of dto.provinceIds) {
        const assignee = await tx.user.findFirst({
          where: { provinceId, role: 'IL_SORUMLUSU', isActive: true },
          select: { id: true, fullName: true },
        });

        if (!assignee) {
          skipped.push(provinceId);
          continue;
        }

        const task = await tx.task.create({
          data: {
            title: dto.title,
            description: dto.description,
            provinceId,
            assigneeId: assignee.id,
            creatorId: creator.id,
            termId: dto.termId,
            priority: dto.priority as PrismaPriority | undefined,
            dueDate: new Date(dto.dueDate),
            featureId: dto.featureId,
            updates: {
              create: {
                authorId: creator.id,
                statusFrom: null,
                statusTo: PrismaStatus.BEKLIYOR,
                note: 'Toplu atama ile görev oluşturuldu.',
              },
            },
            histories: {
              create: {
                userId: creator.id,
                oldStatus: null,
                newStatus: PrismaStatus.BEKLIYOR,
                note: 'Toplu atama ile görev oluşturuldu.',
              },
            },
          },
        });

        await this.notifications.create({
          userId: assignee.id,
          type: NotificationType.GOREV_ATANDI,
          message: `"${task.title}" başlıklı yeni bir görev size atandı.`,
          taskId: task.id,
        });

        created++;
      }
    });

    return { created, skipped };
  }

  async findAll(
    user: AuthUser,
    query: QueryTasksDto,
  ): Promise<PaginatedResponse<TaskDto>> {
    const where = this.buildScopeWhere(user, query);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 25;

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: TASK_INCLUDE,
        orderBy: [{ dueDate: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.task.count({ where }),
    ]);

    const dueSoonDays = this.getDueSoonDays();
    return {
      items: items.map((task) => mapTaskToDto(task, dueSoonDays)),
      total,
      page,
      pageSize,
    };
  }

  private async findTaskOrThrow(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: TASK_INCLUDE,
    });
    if (!task) {
      throw new NotFoundException("Görev bulunamadı.");
    }
    return task;
  }

  async findOne(id: string, user: AuthUser): Promise<TaskDto> {
    const task = await this.findTaskOrThrow(id);
    this.assertCanView(task, user);
    return mapTaskToDto(task, this.getDueSoonDays());
  }

  async update(id: string, dto: UpdateTaskDto): Promise<TaskDto> {
    await this.findTaskOrThrow(id);
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority as PrismaPriority | undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        featureId: dto.featureId,
        parentId: dto.parentId,
      },
      include: TASK_INCLUDE,
    });
    return mapTaskToDto(task, this.getDueSoonDays());
  }

  async reassign(
    id: string,
    dto: ReassignTaskDto,
    actor: AuthUser,
  ): Promise<TaskDto> {
    const existing = await this.findTaskOrThrow(id);

    const assignee = await this.prisma.user.findUnique({
      where: { id: dto.assigneeId },
    });
    if (!assignee || assignee.role !== Role.IL_SORUMLUSU) {
      throw new BadRequestException(
        "Görev yalnızca İl Sorumlusu rolündeki bir kullanıcıya atanabilir.",
      );
    }

    const task = await this.prisma.task.update({
      where: { id },
      data: {
        assigneeId: dto.assigneeId,
        provinceId: dto.provinceId ?? undefined,
        updates: {
          create: {
            authorId: actor.id,
            note: `Görev "${existing.assignee.fullName}" kullanıcısından "${assignee.fullName}" kullanıcısına yeniden atandı.`,
          },
        },
      },
      include: TASK_INCLUDE,
    });

    if (assignee.id !== existing.assigneeId) {
      await this.notifications.create({
        userId: assignee.id,
        type: NotificationType.GOREV_ATANDI,
        message: `"${task.title}" başlıklı görev size atandı.`,
        taskId: task.id,
      });
    }

    return mapTaskToDto(task, this.getDueSoonDays());
  }

  async updateStatus(
    id: string,
    dto: UpdateTaskStatusDto,
    user: AuthUser,
  ): Promise<TaskDto> {
    const existing = await this.findTaskOrThrow(id);
    this.assertCanView(existing, user);
    this.assertCoordinatorCanUpdateStatus(existing, user);

    const isTamamlandi = dto.status === Status.TAMAMLANDI;

    const task = await this.prisma.task.update({
      where: { id },
      data: {
        status: dto.status as PrismaStatus,
        completedAt: isTamamlandi ? new Date() : null,
        ...(dto.evidenceUrl !== undefined
          ? { evidenceUrl: dto.evidenceUrl }
          : {}),
        updates: {
          create: {
            authorId: user.id,
            statusFrom: existing.status,
            statusTo: dto.status as PrismaStatus,
            note: dto.note,
          },
        },
        histories: {
          create: {
            userId: user.id,
            oldStatus: existing.status,
            newStatus: dto.status as PrismaStatus,
            note: dto.note ?? null,
          },
        },
      },
      include: TASK_INCLUDE,
    });

    const notifyUserId =
      user.id === existing.creatorId ? existing.assigneeId : existing.creatorId;
    if (notifyUserId !== user.id) {
      await this.notifications.create({
        userId: notifyUserId,
        type: NotificationType.DURUM_DEGISTI,
        message: `"${task.title}" görevinin durumu güncellendi.`,
        taskId: task.id,
      });
    }

    return mapTaskToDto(task, this.getDueSoonDays());
  }

  async updatePriority(
    id: string,
    dto: UpdateTaskPriorityDto,
    user: AuthUser,
  ): Promise<TaskDto> {
    const existing = await this.findTaskOrThrow(id);
    this.assertCanView(existing, user);
    this.assertCoordinatorCanUpdatePriority(existing, user);

    const task = await this.prisma.task.update({
      where: { id },
      data: {
        priority: dto.priority as PrismaPriority,
        updates: {
          create: {
            authorId: user.id,
            note: dto.note || `Görevin önceliği "${dto.priority}" olarak güncellendi.`,
          },
        },
      },
      include: TASK_INCLUDE,
    });

    const notifyUserId =
      user.id === existing.creatorId ? existing.assigneeId : existing.creatorId;
    if (notifyUserId !== user.id) {
      await this.notifications.create({
        userId: notifyUserId,
        type: NotificationType.DURUM_DEGISTI,
        message: `"${task.title}" görevinin önceliği güncellendi.`,
        taskId: task.id,
      });
    }

    return mapTaskToDto(task, this.getDueSoonDays());
  }

  async addNote(
    id: string,
    dto: AddTaskNoteDto,
    user: AuthUser,
  ): Promise<TaskUpdateDto> {
    const existing = await this.findTaskOrThrow(id);
    this.assertCanView(existing, user);

    const update = await this.prisma.taskUpdate.create({
      data: {
        taskId: id,
        authorId: user.id,
        note: dto.note,
      },
      include: TASK_UPDATE_INCLUDE,
    });

    const notifyUserId =
      user.id === existing.creatorId ? existing.assigneeId : existing.creatorId;
    if (notifyUserId !== user.id) {
      await this.notifications.create({
        userId: notifyUserId,
        type: NotificationType.NOT_EKLENDI,
        message: `"${existing.title}" görevine yeni bir not eklendi.`,
        taskId: id,
      });
    }

    return mapTaskUpdateToDto(update);
  }

  async getUpdates(id: string, user: AuthUser): Promise<TaskUpdateDto[]> {
    const existing = await this.findTaskOrThrow(id);
    this.assertCanView(existing, user);

    const updates = await this.prisma.taskUpdate.findMany({
      where: { taskId: id },
      include: TASK_UPDATE_INCLUDE,
      orderBy: { createdAt: "asc" },
    });

    return updates.map(mapTaskUpdateToDto);
  }

  /**
   * Görev durum değişikliği tarihçesini döner (TaskHistory).
   * Timeline UI için kullanılır.
   */
  async getHistory(
    id: string,
    user: AuthUser,
  ): Promise<
    Array<{
      id: string;
      userId: string | null;
      userFullName: string | null;
      oldStatus: string | null;
      newStatus: string;
      note: string | null;
      createdAt: Date;
    }>
  > {
    const existing = await this.findTaskOrThrow(id);
    this.assertCanView(existing, user);

    const histories = await this.prisma.taskHistory.findMany({
      where: { taskId: id },
      include: {
        user: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return histories.map((h) => ({
      id: h.id,
      userId: h.userId,
      userFullName: h.user?.fullName ?? null,
      oldStatus: h.oldStatus,
      newStatus: h.newStatus,
      note: h.note,
      createdAt: h.createdAt,
    }));
  }
}

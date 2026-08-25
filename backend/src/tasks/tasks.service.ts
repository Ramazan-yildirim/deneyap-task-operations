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
import { AddTaskNoteDto } from "./dto/add-task-note.dto";
import { QueryTasksDto } from "./dto/query-tasks.dto";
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
      ...(query.onlyOverdue ? { status: PrismaStatus.GECIKTI } : {}),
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
        updates: {
          create: {
            authorId: creator.id,
            statusFrom: null,
            statusTo: PrismaStatus.BEKLIYOR,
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

    const task = await this.prisma.task.update({
      where: { id },
      data: {
        status: dto.status as PrismaStatus,
        completedAt: dto.status === Status.TAMAMLANDI ? new Date() : null,
        updates: {
          create: {
            authorId: user.id,
            statusFrom: existing.status,
            statusTo: dto.status as PrismaStatus,
            note: dto.note,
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
}

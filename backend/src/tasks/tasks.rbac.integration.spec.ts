import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  Injectable,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import {
  Priority,
  Role,
  Status,
} from "@deneyap/shared-types";
import { ConfigService } from "@nestjs/config";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";
import { TasksController } from "./tasks.controller";
import { TasksService } from "./tasks.service";
import { AuthUser } from "../common/interfaces/auth-user.interface";

@Injectable()
class MockJwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const roleHeader = req.headers["x-role"] as string | undefined;
    const role = (roleHeader as Role) ?? Role.MERKEZ_OPERASYON;

    const user: AuthUser = {
      id: role === Role.IL_SORUMLUSU ? "assignee-1" : `${role.toLowerCase()}-1`,
      email: `${role.toLowerCase()}@deneyap.org`,
      fullName: `Test ${role}`,
      role,
      provinceId: role === Role.IL_SORUMLUSU ? "province-1" : null,
    };

    req.user = user;
    return true;
  }
}

type TaskRecord = {
  id: string;
  title: string;
  description: string | null;
  provinceId: string;
  province: { id: string; code: number; name: string };
  assigneeId: string;
  assignee: {
    id: string;
    fullName: string;
    email: string;
    role: Role;
    provinceId: string;
    province: { id: string; code: number; name: string };
  };
  creatorId: string;
  creator: {
    id: string;
    fullName: string;
    email: string;
    role: Role;
    provinceId: string | null;
    province: null;
  };
  termId: string;
  term: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
  };
  priority: Priority;
  status: Status;
  dueDate: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

function buildTask(overrides: Partial<TaskRecord>): TaskRecord {
  const province = { id: "province-1", code: 34, name: "İstanbul" };
  const now = new Date();

  return {
    id: overrides.id ?? "task-1",
    title: "Görev",
    description: null,
    provinceId: province.id,
    province,
    assigneeId: "assignee-1",
    assignee: {
      id: "assignee-1",
      fullName: "Ayşe Demir",
      email: "il.istanbul@deneyap.org",
      role: Role.IL_SORUMLUSU,
      provinceId: province.id,
      province,
    },
    creatorId: "creator-1",
    creator: {
      id: "creator-1",
      fullName: "Elif Yılmaz",
      email: "merkez1@deneyap.org",
      role: Role.MERKEZ_OPERASYON,
      provinceId: null,
      province: null,
    },
    termId: "term-1",
    term: {
      id: "term-1",
      name: "2026-2027 Dönemi",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2027-06-30"),
      isActive: true,
    },
    priority: Priority.NORMAL,
    status: Status.BEKLIYOR,
    dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    completedAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("Tasks RBAC integration", () => {
  let app: INestApplication;

  const taskStore: Record<string, TaskRecord> = {
    "normal-task": buildTask({
      id: "normal-task",
      status: Status.BEKLIYOR,
      priority: Priority.NORMAL,
    }),
    "overdue-task": buildTask({
      id: "overdue-task",
      status: Status.GECIKTI,
      priority: Priority.NORMAL,
    }),
    "critical-task": buildTask({
      id: "critical-task",
      status: Status.BEKLIYOR,
      priority: Priority.KRITIK,
    }),
  };

  const prismaMock = {
    task: {
      findMany: jest.fn(async () => Object.values(taskStore)),
      count: jest.fn(async () => Object.keys(taskStore).length),
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => {
        return taskStore[where.id] ?? null;
      }),
      update: jest.fn(async ({
        where,
        data,
      }: {
        where: { id: string };
        data: {
          status?: Status;
          completedAt?: Date | null;
        };
      }) => {
        const existing = taskStore[where.id];
        if (!existing) return null;

        const updated: TaskRecord = {
          ...existing,
          status: (data.status as Status) ?? existing.status,
          completedAt:
            data.completedAt === undefined ? existing.completedAt : data.completedAt,
          updatedAt: new Date(),
        };

        taskStore[where.id] = updated;
        return updated;
      }),
    },
  };

  const notificationsMock = {
    create: jest.fn(async () => undefined),
  };

  beforeAll(async () => {
    const testingModuleBuilder = Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        TasksService,
        RolesGuard,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: NotificationsService,
          useValue: notificationsMock,
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn(() => "3") },
        },
      ],
    });

    testingModuleBuilder.overrideGuard(JwtAuthGuard).useClass(MockJwtAuthGuard);

    const moduleRef: TestingModule = await testingModuleBuilder.compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("YETKILI_YONETICI should receive 403 on task list", async () => {
    const res = await request(app.getHttpServer())
      .get("/tasks")
      .set("x-role", Role.YETKILI_YONETICI);

    expect(res.status).toBe(403);
  });

  it("YETKILI_YONETICI should receive 403 on task detail", async () => {
    const res = await request(app.getHttpServer())
      .get("/tasks/normal-task")
      .set("x-role", Role.YETKILI_YONETICI);

    expect(res.status).toBe(403);
  });

  it("YETKILI_YONETICI should receive 403 on task updates", async () => {
    const res = await request(app.getHttpServer())
      .get("/tasks/normal-task/updates")
      .set("x-role", Role.YETKILI_YONETICI);

    expect(res.status).toBe(403);
  });

  it("KOORDINATOR should receive 403 on normal task status update", async () => {
    const res = await request(app.getHttpServer())
      .patch("/tasks/normal-task/status")
      .set("x-role", Role.KOORDINATOR)
      .send({ status: Status.DEVAM_EDIYOR });

    expect(res.status).toBe(403);
    expect(String(res.body.message)).toContain("Koordinatör yalnızca geciken veya kritik");
  });

  it("KOORDINATOR should update overdue task status", async () => {
    const res = await request(app.getHttpServer())
      .patch("/tasks/overdue-task/status")
      .set("x-role", Role.KOORDINATOR)
      .send({ status: Status.DEVAM_EDIYOR });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe("overdue-task");
    expect(res.body.status).toBe(Status.DEVAM_EDIYOR);
  });

  it("KOORDINATOR should update critical task status", async () => {
    const res = await request(app.getHttpServer())
      .patch("/tasks/critical-task/status")
      .set("x-role", Role.KOORDINATOR)
      .send({ status: Status.DEVAM_EDIYOR });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe("critical-task");
    expect(res.body.status).toBe(Status.DEVAM_EDIYOR);
  });
});

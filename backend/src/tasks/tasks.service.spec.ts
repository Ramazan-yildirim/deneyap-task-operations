import { ForbiddenException } from "@nestjs/common";
import { Role, Status } from "@deneyap/shared-types";
import { TasksService } from "./tasks.service";
import { AuthUser } from "../common/interfaces/auth-user.interface";

function buildFakeTask(overrides: Partial<any> = {}) {
  const province = { id: "province-1", code: 34, name: "İstanbul" };
  const assignee = {
    id: "assignee-1",
    fullName: "Ayşe Demir",
    email: "il.istanbul@deneyap.org",
    role: "IL_SORUMLUSU",
    province,
    provinceId: province.id,
    isActive: true,
  };
  const creator = {
    id: "creator-1",
    fullName: "Elif Yılmaz",
    email: "merkez1@deneyap.org",
    role: "MERKEZ_OPERASYON",
    province: null,
    provinceId: null,
    isActive: true,
  };
  const term = {
    id: "term-1",
    name: "2025-2026 Dönemi",
    startDate: new Date("2025-09-01"),
    endDate: new Date("2026-06-30"),
    isActive: true,
  };

  return {
    id: "task-1",
    title: "Test görevi",
    description: null,
    provinceId: province.id,
    province,
    assigneeId: assignee.id,
    assignee,
    creatorId: creator.id,
    creator,
    termId: term.id,
    term,
    priority: "NORMAL",
    status: "BEKLIYOR",
    dueDate: new Date("2026-12-31"),
    completedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function buildService() {
  const prisma = {
    task: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    user: { findUnique: jest.fn() },
  };
  const notifications = { create: jest.fn() };
  const configService = { get: jest.fn().mockReturnValue("3") };

  const service = new TasksService(
    prisma as any,
    notifications as any,
    configService as any,
  );

  return { service, prisma, notifications };
}

describe("TasksService — satır bazlı görünürlük (buildScopeWhere)", () => {
  it("İl Sorumlusu, findAll çağrısında yalnızca kendi görevlerinin filtresini görür", async () => {
    const { service, prisma } = buildService();
    prisma.task.findMany.mockResolvedValue([]);
    prisma.task.count.mockResolvedValue(0);

    const ilSorumlusu: AuthUser = {
      id: "assignee-1",
      email: "il.istanbul@deneyap.org",
      fullName: "Ayşe Demir",
      role: Role.IL_SORUMLUSU,
      provinceId: "province-1",
    };

    await service.findAll(ilSorumlusu, {} as any);

    const whereArg = prisma.task.findMany.mock.calls[0][0].where;
    expect(whereArg.assigneeId).toBe("assignee-1");
  });

  it("Merkez Operasyon Ekibi için assigneeId zorla filtrelenmez", async () => {
    const { service, prisma } = buildService();
    prisma.task.findMany.mockResolvedValue([]);
    prisma.task.count.mockResolvedValue(0);

    const merkez: AuthUser = {
      id: "creator-1",
      email: "merkez1@deneyap.org",
      fullName: "Elif Yılmaz",
      role: Role.MERKEZ_OPERASYON,
      provinceId: null,
    };

    await service.findAll(merkez, {} as any);

    const whereArg = prisma.task.findMany.mock.calls[0][0].where;
    expect(whereArg.assigneeId).toBeUndefined();
  });
});

describe("TasksService — tekil görev erişimi (assertCanView)", () => {
  it("İl Sorumlusu, kendisine ait olmayan bir görevi görüntülemeye çalışırsa Forbidden fırlatır", async () => {
    const { service, prisma } = buildService();
    prisma.task.findUnique.mockResolvedValue(
      buildFakeTask({ assigneeId: "baska-kullanici" }),
    );

    const ilSorumlusu: AuthUser = {
      id: "assignee-1",
      email: "il.istanbul@deneyap.org",
      fullName: "Ayşe Demir",
      role: Role.IL_SORUMLUSU,
      provinceId: "province-1",
    };

    await expect(service.findOne("task-1", ilSorumlusu)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it("İl Sorumlusu, kendisine atanan görevi sorunsuz görüntüler", async () => {
    const { service, prisma } = buildService();
    prisma.task.findUnique.mockResolvedValue(
      buildFakeTask({ assigneeId: "assignee-1" }),
    );

    const ilSorumlusu: AuthUser = {
      id: "assignee-1",
      email: "il.istanbul@deneyap.org",
      fullName: "Ayşe Demir",
      role: Role.IL_SORUMLUSU,
      provinceId: "province-1",
    };

    const result = await service.findOne("task-1", ilSorumlusu);
    expect(result.id).toBe("task-1");
  });

  it("Koordinatör, kendisine atanmamış bir görevi de görüntüleyebilir", async () => {
    const { service, prisma } = buildService();
    prisma.task.findUnique.mockResolvedValue(
      buildFakeTask({ assigneeId: "baska-kullanici" }),
    );

    const koordinator: AuthUser = {
      id: "koordinator-1",
      email: "koordinator1@deneyap.org",
      fullName: "Hakan Koç",
      role: Role.KOORDINATOR,
      provinceId: null,
    };

    const result = await service.findOne("task-1", koordinator);
    expect(result.id).toBe("task-1");
  });
});

describe("TasksService — Koordinatör müdahale kuralı", () => {
  it("Koordinatör, gecikmeyen ve kritik olmayan görevde durum güncelleyemez", async () => {
    const { service, prisma } = buildService();
    prisma.task.findUnique.mockResolvedValue(
      buildFakeTask({ status: "BEKLIYOR", priority: "NORMAL" }),
    );

    const koordinator: AuthUser = {
      id: "koordinator-1",
      email: "koordinator1@deneyap.org",
      fullName: "Hakan Koç",
      role: Role.KOORDINATOR,
      provinceId: null,
    };

    await expect(
      service.updateStatus(
        "task-1",
        { status: Status.DEVAM_EDIYOR },
        koordinator,
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.task.update).not.toHaveBeenCalled();
  });

  it("Koordinatör, geciken görevde durum güncelleyebilir", async () => {
    const { service, prisma } = buildService();
    prisma.task.findUnique.mockResolvedValue(
      buildFakeTask({ status: "GECIKTI", priority: "NORMAL" }),
    );
    prisma.task.update.mockResolvedValue(
      buildFakeTask({ status: "DEVAM_EDIYOR", priority: "NORMAL" }),
    );

    const koordinator: AuthUser = {
      id: "koordinator-1",
      email: "koordinator1@deneyap.org",
      fullName: "Hakan Koç",
      role: Role.KOORDINATOR,
      provinceId: null,
    };

    const result = await service.updateStatus(
      "task-1",
      { status: Status.DEVAM_EDIYOR },
      koordinator,
    );

    expect(result.status).toBe(Status.DEVAM_EDIYOR);
    expect(prisma.task.update).toHaveBeenCalledTimes(1);
  });
});

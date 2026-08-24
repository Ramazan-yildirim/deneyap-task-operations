import { OverdueProcessor } from "./overdue.processor";

function buildProcessor() {
  const prisma = {
    task: {
      findMany: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
    },
  };
  const notifications = { create: jest.fn() };
  const configService = { get: jest.fn().mockReturnValue("3") };

  const processor = new OverdueProcessor(
    prisma as any,
    notifications as any,
    configService as any,
  );

  return { processor, prisma, notifications };
}

describe("OverdueProcessor", () => {
  it("termini geçmiş görevleri GECIKTI yapar ve her biri için bildirim üretir", async () => {
    const { processor, prisma, notifications } = buildProcessor();

    prisma.task.findMany
      .mockResolvedValueOnce([
        { id: "t1", title: "Görev 1", status: "BEKLIYOR", assigneeId: "u1" },
        { id: "t2", title: "Görev 2", status: "DEVAM_EDIYOR", assigneeId: "u2" },
      ])
      .mockResolvedValueOnce([]); // due-soon taraması

    const result = await processor.process({} as any);

    expect(result.markedOverdue).toBe(2);
    expect(prisma.task.update).toHaveBeenCalledTimes(2);
    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "t1" },
        data: expect.objectContaining({ status: "GECIKTI" }),
      }),
    );
    expect(notifications.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "u1", type: "TERMIN_GECTI" }),
    );
  });

  it("kullanıcı manuel olarak GECIKTI seçmiş olsaydı bile bu job dışında hiçbir yerde GECIKTI atanmaz — sorgu tamamlanmış/gecikmiş görevleri hariç tutar", async () => {
    const { processor, prisma } = buildProcessor();
    prisma.task.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

    await processor.process({} as any);

    const overdueQueryWhere = prisma.task.findMany.mock.calls[0][0].where;
    expect(overdueQueryWhere.status.notIn).toEqual(["TAMAMLANDI", "GECIKTI"]);
  });

  it("yaklaşıyor bildirimi zaten üretilmiş bir görevi tekrar sorgulamaz (idempotency)", async () => {
    const { processor, prisma, notifications } = buildProcessor();
    prisma.task.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([
      { id: "t3", title: "Görev 3", assigneeId: "u3" },
    ]);

    const result = await processor.process({} as any);

    const dueSoonQueryWhere = prisma.task.findMany.mock.calls[1][0].where;
    expect(dueSoonQueryWhere.dueSoonNotifiedAt).toBeNull();
    expect(result.dueSoonNotified).toBe(1);
    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "t3" },
        data: expect.objectContaining({ dueSoonNotifiedAt: expect.any(Date) }),
      }),
    );
    expect(notifications.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "u3", type: "TERMIN_YAKLASIYOR" }),
    );
  });
});

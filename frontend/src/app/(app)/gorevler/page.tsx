"use client";

import { useSearchParams } from "next/navigation";
import { Priority, Role, Status } from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import { TaskTable } from "@/components/tasks/task-table";
import { TaskFilterBar } from "@/components/tasks/task-filter-bar";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { useTasks } from "@/hooks/use-tasks";

export default function GorevlerPage() {
  const user = useSession();
  const searchParams = useSearchParams();

  const { data, isLoading } = useTasks({
    status: (searchParams.get("durum") as Status) || undefined,
    priority: (searchParams.get("oncelik") as Priority) || undefined,
    provinceId: searchParams.get("il") || undefined,
    termId: searchParams.get("donem") || undefined,
    pageSize: 100,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">Görevler</h1>
        {user.role === Role.MERKEZ_OPERASYON && <TaskFormDialog />}
      </div>

      <TaskFilterBar />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Yükleniyor...</p>
      ) : (
        <TaskTable tasks={data?.items ?? []} basePath="/gorevler" />
      )}
    </div>
  );
}

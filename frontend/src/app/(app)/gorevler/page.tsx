"use client";

import { Priority, Role, Status } from "@deneyap/shared-types";
import { useSearchParams } from "next/navigation";
import { useSession } from "@/components/auth/session-provider";
import { PageHeader } from "@/components/layout/page-header";
import { TaskFilterBar } from "@/components/tasks/task-filter-bar";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { BulkTaskFormDialog } from "@/components/tasks/bulk-task-form-dialog";
import { TaskTable } from "@/components/tasks/task-table";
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
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Görev Yönetimi"
        description="Tüm illerdeki görevleri, sorumluları ve termin durumlarını tek çalışma alanından yönetin."
        action={
          user.role === Role.MERKEZ_OPERASYON ? (
            <div className="flex items-center gap-2">
              <BulkTaskFormDialog />
              <TaskFormDialog />
            </div>
          ) : undefined
        }
      />
      <TaskFilterBar />
      {isLoading ? (
        <div className="h-72 animate-pulse rounded-xl border border-border bg-card" aria-label="Görevler yükleniyor" />
      ) : (
        <TaskTable tasks={data?.items ?? []} basePath="/gorevler" />
      )}
    </div>
  );
}

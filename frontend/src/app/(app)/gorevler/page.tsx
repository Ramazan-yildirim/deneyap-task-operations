"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Priority, Role, Status } from "@deneyap/shared-types";
import { useSearchParams } from "next/navigation";
import { useSession } from "@/components/auth/session-provider";
import { PageHeader } from "@/components/layout/page-header";
import { TaskFilterBar } from "@/components/tasks/task-filter-bar";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { BulkTaskFormDialog } from "@/components/tasks/bulk-task-form-dialog";
import { TaskTable } from "@/components/tasks/task-table";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/use-tasks";

const PAGE_SIZE = 25;

export default function GorevlerPage() {
  const user = useSession();
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);

  // Filtre değişince sayfa 1'e dön
  useEffect(() => { setPage(1); }, [searchParams.toString()]);

  const { data, isLoading } = useTasks({
    status: (searchParams.get("durum") as Status) || undefined,
    priority: (searchParams.get("oncelik") as Priority) || undefined,
    provinceId: searchParams.get("il") || undefined,
    termId: searchParams.get("donem") || undefined,
    search: searchParams.get("arama") || undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 1;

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

      {/* Sayfalama */}
      {!isLoading && data && data.total > PAGE_SIZE && (
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{data.total}</span> görevden{" "}
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.total)} arası gösteriliyor
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Önceki sayfa"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-3 text-sm font-medium text-foreground">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Sonraki sayfa"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

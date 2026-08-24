"use client";

import { AlarmClock, CheckCircle2, ClipboardList, TriangleAlert } from "lucide-react";
import { StatCard } from "@/components/reports/stat-card";
import { StatusBreakdownChart } from "@/components/reports/status-breakdown-chart";
import { BreakdownTable } from "@/components/reports/breakdown-table";
import { TaskTable } from "@/components/tasks/task-table";
import {
  useDashboardSummary,
  useOverdueTasks,
  useProvinceBreakdown,
  useTermBreakdown,
} from "@/hooks/use-reports";

export default function RaporlarPage() {
  const { data: summary, isLoading } = useDashboardSummary();
  const { data: overdueTasks } = useOverdueTasks();
  const { data: provinceRows } = useProvinceBreakdown();
  const { data: termRows } = useTermBreakdown();

  if (isLoading || !summary) {
    return <p className="text-sm text-muted-foreground">Yükleniyor...</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-foreground">Raporlar</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Toplam Görev"
          value={String(summary.totalTasks)}
          icon={ClipboardList}
          tone="navy"
        />
        <StatCard
          label="Tamamlanma Oranı"
          value={`%${Math.round(summary.completionRate * 100)}`}
          icon={CheckCircle2}
          tone="primary"
        />
        <StatCard
          label="Geciken Görev"
          value={String(summary.overdueCount)}
          icon={TriangleAlert}
          tone="destructive"
        />
        <StatCard
          label="Termini Yaklaşan"
          value={String(summary.dueSoonCount)}
          icon={AlarmClock}
          tone="gold"
        />
      </div>

      <div className="rounded-md border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Durum Dağılımı</h2>
        <StatusBreakdownChart byStatus={summary.byStatus} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BreakdownTable
          title="İl Bazında Dağılım"
          rows={
            provinceRows?.map((r) => ({
              key: r.provinceId,
              name: r.provinceName,
              total: r.total,
              overdueCount: r.overdueCount,
              completedCount: r.completedCount,
            })) ?? []
          }
        />
        <BreakdownTable
          title="Dönem Bazında Dağılım"
          rows={
            termRows?.map((r) => ({
              key: r.termId,
              name: r.termName,
              total: r.total,
              overdueCount: r.overdueCount,
              completedCount: r.completedCount,
            })) ?? []
          }
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-foreground">Geciken Görevler</h2>
        <TaskTable tasks={overdueTasks ?? []} basePath="/gorevler" />
      </div>
    </div>
  );
}

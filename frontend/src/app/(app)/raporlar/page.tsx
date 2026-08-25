"use client";

import { AlarmClock, CheckCircle2, ClipboardList, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BreakdownTable } from "@/components/reports/breakdown-table";
import { StatCard } from "@/components/reports/stat-card";
import { StatusBreakdownChart } from "@/components/reports/status-breakdown-chart";
import { TaskTable } from "@/components/tasks/task-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useDashboardSummary,
  useOverdueTasks,
  useProvinceBreakdown,
  useTermBreakdown,
} from "@/hooks/use-reports";
import { TurkeyMap } from "@/components/dashboard/turkey-map";

export default function RaporlarPage() {
  const { data: summary, isLoading } = useDashboardSummary();
  const { data: overdueTasks } = useOverdueTasks();
  const { data: provinceRows } = useProvinceBreakdown();
  const { data: termRows } = useTermBreakdown();

  if (isLoading || !summary) {
    return <div className="h-96 animate-pulse rounded-xl border border-border bg-card" aria-label="Raporlar yükleniyor" />;
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Operasyon Görünümü"
        title="Raporlar ve Analiz"
        description="Görev performansını, gecikme risklerini ve tamamlanma oranlarını il ve dönem bazında değerlendirin."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Toplam Görev" value={String(summary.totalTasks)} icon={ClipboardList} tone="navy" />
        <StatCard label="Tamamlanma Oranı" value={`%${Math.round(summary.completionRate * 100)}`} icon={CheckCircle2} tone="primary" />
        <StatCard label="Geciken Görev" value={String(summary.overdueCount)} icon={TriangleAlert} tone="destructive" />
        <StatCard label="Termini Yaklaşan" value={String(summary.dueSoonCount)} icon={AlarmClock} tone="gold" />
      </div>

      <Card>
        <CardHeader className="border-b border-border/80">
          <CardTitle>Durum Dağılımı</CardTitle>
          <p className="text-xs text-muted-foreground">Tüm görevlerin güncel durumlara göre dağılımı</p>
        </CardHeader>
        <CardContent className="pt-5">
          <StatusBreakdownChart byStatus={summary.byStatus} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border/80">
          <CardTitle>🗺️ İl Bazlı Başarı Haritası</CardTitle>
          <p className="text-xs text-muted-foreground">
            İllerin görev tamamlanma oranına göre renk kodlu görünümü. Üzerine gelin, detayları görün.
          </p>
        </CardHeader>
        <CardContent className="pt-5">
          <TurkeyMap />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownTable
          title="İl Bazında Dağılım"
          rows={provinceRows?.map((row) => ({
            key: row.provinceId,
            name: row.provinceName,
            total: row.total,
            overdueCount: row.overdueCount,
            completedCount: row.completedCount,
          })) ?? []}
        />
        <BreakdownTable
          title="Dönem Bazında Dağılım"
          rows={termRows?.map((row) => ({
            key: row.termId,
            name: row.termName,
            total: row.total,
            overdueCount: row.overdueCount,
            completedCount: row.completedCount,
          })) ?? []}
        />
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-destructive" />
          <h3 className="text-base font-semibold text-navy">Geciken Görevler</h3>
        </div>
        <TaskTable tasks={overdueTasks ?? []} basePath="/gorevler" />
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  AlarmClock,
  Bot,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  Sparkles,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BreakdownTable } from "@/components/reports/breakdown-table";
import { StatCard } from "@/components/reports/stat-card";
import { StatusBreakdownChart } from "@/components/reports/status-breakdown-chart";
import { TaskTable } from "@/components/tasks/task-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useDashboardSummary,
  useOverdueTasks,
  useProvinceBreakdown,
  useTermBreakdown,
} from "@/hooks/use-reports";
import { useAnalyzeReport } from "@/hooks/use-ai";
import { TurkeyMap } from "@/components/dashboard/turkey-map";

export default function RaporlarPage() {
  const { data: summary, isLoading } = useDashboardSummary();
  const { data: overdueTasks } = useOverdueTasks();
  const { data: provinceRows } = useProvinceBreakdown();
  const { data: termRows } = useTermBreakdown();

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const analyzeMutation = useAnalyzeReport();

  async function handleAnalyze() {
    if (!summary) return;
    try {
      const topProvinces = (provinceRows ?? [])
        .sort((a, b) => b.overdueCount - a.overdueCount)
        .map((p) => ({ name: p.provinceName, overdueCount: p.overdueCount }));

      const res = await analyzeMutation.mutateAsync({
        totalTasks: summary.totalTasks,
        completionRate: summary.completionRate,
        overdueCount: summary.overdueCount,
        dueSoonCount: summary.dueSoonCount,
        byStatus: summary.byStatus,
        topOverdueProvinces: topProvinces,
      });
      setAiAnalysis(res);
    } catch {
      // ignore
    }
  }

  if (isLoading || !summary) {
    return <div className="h-96 animate-pulse rounded-xl border border-border bg-card" aria-label="Raporlar yükleniyor" />;
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Operasyon Görünümü"
        title="Raporlar ve Analiz"
        description="Görev performansını, gecikme risklerini ve tamamlanma oranlarını il ve dönem bazında değerlendirin."
        action={
          <Button
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending}
            className="gap-2 bg-gradient-to-r from-primary via-indigo-600 to-violet-600 text-white shadow-md hover:opacity-90"
          >
            {analyzeMutation.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-amber-300" />
            )}
            <span>{analyzeMutation.isPending ? "Yapay Zeka Analiz Ediyor..." : "YZ Operasyonel Analiz"}</span>
          </Button>
        }
      />

      {/* Yapay Zeka Analiz Kutusu */}
      {(aiAnalysis || analyzeMutation.isPending) && (
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/60 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/20 dark:via-background dark:to-violet-950/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-indigo-100/80 pb-3 pt-4 dark:border-indigo-900/30">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold text-indigo-950 dark:text-indigo-200">
                  Gemini YZ Operasyon Analizi & Stratejik Öneriler
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  Gerçek zamanlı görev ve il performans verileri yapay zeka ile yorumlandı
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
              className="h-8 gap-1 text-xs text-indigo-700 hover:bg-indigo-100/50 dark:text-indigo-300"
            >
              <RefreshCw className={`h-3 w-3 ${analyzeMutation.isPending ? "animate-spin" : ""}`} />
              Yenile
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {analyzeMutation.isPending ? (
              <div className="flex flex-col gap-2 py-4 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 animate-pulse dark:bg-indigo-900/40">
                  <Zap className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-foreground">Veriler analiz ediliyor...</p>
                <p className="text-xs text-muted-foreground">Türkiye geneli gecikme ve tamamlama oranları değerlendiriliyor.</p>
              </div>
            ) : (
              <div className="prose prose-sm max-w-none text-foreground">
                <div className="space-y-2 text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:text-slate-200">
                  {aiAnalysis}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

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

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
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const analyzeMutation = useAnalyzeReport();

  const loading = isAnalyzing || analyzeMutation.isPending;

  async function handleAnalyze() {
    if (!summary) return;
    setIsAnalyzing(true);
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
    } catch (err) {
      console.error("AI Report Analysis Error:", err);
    } finally {
      setIsAnalyzing(false);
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
            disabled={loading}
            className="gap-2 bg-gradient-to-r from-primary via-indigo-600 to-violet-600 text-white shadow-md hover:opacity-90"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-amber-300" />
            )}
            <span>{loading ? "Yapay Zeka Analiz Ediyor..." : "YZ Operasyonel Analiz"}</span>
          </Button>
        }
      />

      {/* Yapay Zeka Analiz Kutusu */}
      {(aiAnalysis || loading) && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5 shadow-sm dark:border-indigo-800 dark:bg-indigo-950/20">
          <div className="flex flex-row items-center justify-between border-b border-indigo-100 pb-3 dark:border-indigo-800/40">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Gemini YZ Operasyon Analizi & Stratejik Öneriler
                </h3>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Gerçek zamanlı görev ve il performans verileri yapay zeka ile yorumlandı
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAnalyze}
              disabled={loading}
              className="h-8 gap-1.5 border-indigo-200 bg-white text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Yenile
            </Button>
          </div>
          <div className="pt-4">
            {loading ? (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 animate-pulse dark:bg-indigo-900/50">
                  <Zap className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Veriler analiz ediliyor...</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Türkiye geneli gecikme ve tamamlama oranları değerlendiriliyor.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {aiAnalysis
                  ?.split("\n")
                  .filter((line) => line.trim().length > 0)
                  .map((line, idx) => {
                    const badgeStyles = [
                      { bg: "bg-blue-100 text-blue-800 border-blue-200", label: "Genel Durum" },
                      { bg: "bg-amber-100 text-amber-800 border-amber-200", label: "Kritik Risk" },
                      { bg: "bg-emerald-100 text-emerald-800 border-emerald-200", label: "Önerilen Aksiyon" },
                    ];
                    const badge = badgeStyles[idx % badgeStyles.length];
                    const cleanLine = line.replace(/^[0-9]+[\.\-\)]\s*/, "");

                    return (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row sm:items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                      >
                        <span
                          className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-bold ${badge.bg}`}
                        >
                          {badge.label}
                        </span>
                        <p className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                          {cleanLine}
                        </p>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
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

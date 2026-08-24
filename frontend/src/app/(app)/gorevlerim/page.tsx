"use client";

import { useState } from "react";
import { Status, STATUS_LABELS } from "@deneyap/shared-types";
import { PageHeader } from "@/components/layout/page-header";
import { TaskTable } from "@/components/tasks/task-table";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/use-tasks";

const TABS: { label: string; value: Status | undefined }[] = [
  { label: "Tümü", value: undefined },
  ...Object.values(Status).map((status) => ({ label: STATUS_LABELS[status], value: status })),
];

export default function GorevlerimPage() {
  const [activeTab, setActiveTab] = useState<Status | undefined>();
  const { data, isLoading } = useTasks({ status: activeTab, pageSize: 100 });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Görevlerim"
        description="Size atanan işleri öncelik, durum ve termin bilgileriyle birlikte takip edin."
      />
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-card p-1.5 shadow-sm">
        {TABS.map((tab) => (
          <Button
            key={tab.label}
            size="sm"
            variant={activeTab === tab.value ? "default" : "ghost"}
            onClick={() => setActiveTab(tab.value)}
            className="flex-auto sm:flex-none"
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {isLoading ? (
        <div className="h-72 animate-pulse rounded-xl border border-border bg-card" aria-label="Görevler yükleniyor" />
      ) : (
        <TaskTable tasks={data?.items ?? []} basePath="/gorevlerim" showAssignee={false} />
      )}
    </div>
  );
}

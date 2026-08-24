"use client";

import { useState } from "react";
import { Status, STATUS_LABELS } from "@deneyap/shared-types";
import { TaskTable } from "@/components/tasks/task-table";
import { useTasks } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";

const TABS: { label: string; value: Status | undefined }[] = [
  { label: "Tümü", value: undefined },
  ...Object.values(Status).map((status) => ({ label: STATUS_LABELS[status], value: status })),
];

export default function GorevlerimPage() {
  const [activeTab, setActiveTab] = useState<Status | undefined>(undefined);
  const { data, isLoading } = useTasks({ status: activeTab, pageSize: 100 });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold text-foreground">Görevlerim</h1>

      <div className="flex flex-wrap gap-1 border-b border-border pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              activeTab === tab.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Yükleniyor...</p>
      ) : (
        <TaskTable tasks={data?.items ?? []} basePath="/gorevlerim" showAssignee={false} />
      )}
    </div>
  );
}

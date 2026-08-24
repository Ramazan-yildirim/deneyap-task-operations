"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useProvinceResponsibles } from "@/hooks/use-users";
import { useReassignTask } from "@/hooks/use-tasks";

export function ReassignTaskForm({
  taskId,
  currentAssigneeId,
}: {
  taskId: string;
  currentAssigneeId: string;
}) {
  const { data: responsibles } = useProvinceResponsibles();
  const reassign = useReassignTask(taskId);
  const [selected, setSelected] = useState(currentAssigneeId);

  const otherOptions = responsibles?.filter((r) => r.id !== currentAssigneeId) ?? [];

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground">Yeniden ata</label>
      <div className="flex gap-2">
        <select
          className="h-9 rounded-md border border-border bg-card px-2 text-sm"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          <option value={currentAssigneeId} disabled>
            Sorumlu seçin
          </option>
          {otherOptions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.fullName} — {r.province?.name}
            </option>
          ))}
        </select>
        <Button
          variant="outline"
          size="sm"
          disabled={selected === currentAssigneeId || reassign.isPending}
          onClick={() => {
            const assignee = responsibles?.find((r) => r.id === selected);
            if (!assignee?.province) return;
            reassign.mutate({ assigneeId: selected, provinceId: assignee.province.id });
          }}
        >
          Ata
        </Button>
      </div>
    </div>
  );
}

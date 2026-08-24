"use client";

import Link from "next/link";
import { TaskDto } from "@deneyap/shared-types";
import { TaskStatusBadge } from "./task-status-badge";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskDeadlineBadge } from "./task-deadline-badge";
import { formatDate } from "@/lib/utils";

export function TaskTable({
  tasks,
  basePath,
  showAssignee = true,
}: {
  tasks: TaskDto[];
  basePath: string;
  showAssignee?: boolean;
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-md border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Gösterilecek görev bulunamadı.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-card">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="px-4 py-2 font-medium">Görev</th>
            <th className="px-4 py-2 font-medium">İl</th>
            {showAssignee && <th className="px-4 py-2 font-medium">Sorumlu</th>}
            <th className="px-4 py-2 font-medium">Öncelik</th>
            <th className="px-4 py-2 font-medium">Durum</th>
            <th className="px-4 py-2 font-medium">Termin</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr
              key={task.id}
              className="border-b border-border last:border-0 hover:bg-muted/50"
            >
              <td className="px-4 py-3">
                <Link
                  href={`${basePath}/${task.id}`}
                  className="font-medium text-foreground hover:text-primary hover:underline"
                >
                  {task.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{task.province.name}</td>
              {showAssignee && (
                <td className="px-4 py-3 text-muted-foreground">
                  {task.assignee.fullName}
                </td>
              )}
              <td className="px-4 py-3">
                <TaskPriorityBadge priority={task.priority} />
              </td>
              <td className="px-4 py-3">
                <TaskStatusBadge status={task.status} />
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">{formatDate(task.dueDate)}</span>
                  <TaskDeadlineBadge
                    isDueSoon={task.isDueSoon}
                    daysUntilDue={task.daysUntilDue}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { ChevronRight, ClipboardX } from "lucide-react";
import Link from "next/link";
import { TaskDto } from "@deneyap/shared-types";
import { TaskDeadlineBadge } from "./task-deadline-badge";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskStatusBadge } from "./task-status-badge";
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
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <ClipboardX className="h-5 w-5" />
        </span>
        <p className="mt-4 text-sm font-semibold text-foreground">Gösterilecek görev bulunamadı</p>
        <p className="mt-1 text-xs text-muted-foreground">Filtreleri değiştirerek tekrar deneyebilirsiniz.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(16,47,80,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/55 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3.5">Görev</th>
              <th className="px-4 py-3.5">İl</th>
              <th className="px-4 py-3.5">Bağlantı / Talep</th>
              {showAssignee ? <th className="px-4 py-3.5">Sorumlu</th> : null}
              <th className="px-4 py-3.5">Öncelik</th>
              <th className="px-4 py-3.5">Durum</th>
              <th className="px-4 py-3.5">Termin</th>
              <th className="w-12 px-3 py-3.5"><span className="sr-only">Detay</span></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="group border-b border-border/70 transition-colors last:border-0 hover:bg-secondary/35">
                <td className="px-5 py-4">
                  <Link href={`${basePath}/${task.id}`} className="font-semibold text-foreground transition-colors hover:text-primary">
                    {task.title}
                  </Link>
                  <p className="mt-1 text-[11px] text-muted-foreground">#{task.id.slice(0, 8).toUpperCase()}</p>
                </td>
                <td className="px-4 py-4 text-muted-foreground">{task.province.name}</td>
                <td className="px-4 py-4">
                  {task.feature?.epic?.demand ? (
                    <Link href={`/talepler/${task.feature.epic.demand.id}`} className="inline-flex max-w-[150px] truncate text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-md hover:bg-primary/20 transition-colors" title={task.feature.epic.demand.title}>
                      {task.feature.epic.demand.title}
                    </Link>
                  ) : (
                    <span className="text-xs text-muted-foreground/50">-</span>
                  )}
                </td>
                {showAssignee ? <td className="px-4 py-4 text-muted-foreground">{task.assignee.fullName}</td> : null}
                <td className="px-4 py-4"><TaskPriorityBadge priority={task.priority} /></td>
                <td className="px-4 py-4"><TaskStatusBadge status={task.status} /></td>
                <td className="px-4 py-4">
                  <div className="flex flex-col items-start gap-1.5">
                    <span className="text-xs font-medium text-foreground">{formatDate(task.dueDate)}</span>
                    <TaskDeadlineBadge isDueSoon={task.isDueSoon} daysUntilDue={task.daysUntilDue} />
                  </div>
                </td>
                <td className="px-3 py-4">
                  <Link href={`${basePath}/${task.id}`} aria-label={`${task.title} detayını aç`} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors group-hover:bg-white group-hover:text-primary">
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

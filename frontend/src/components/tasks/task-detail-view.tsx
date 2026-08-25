"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  MANUAL_STATUS_OPTIONS,
  Priority,
  Role,
  Status,
  STATUS_LABELS,
} from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskStatusBadge } from "./task-status-badge";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskDeadlineBadge } from "./task-deadline-badge";
import { TaskTimeline } from "./task-timeline";
import { ReassignTaskForm } from "./reassign-task-form";
import {
  useAddTaskNote,
  useTask,
  useTaskUpdates,
  useUpdateTaskStatus,
} from "@/hooks/use-tasks";
import { formatDate } from "@/lib/utils";

export function TaskDetailView({ taskId, basePath }: { taskId: string; basePath: string }) {
  const user = useSession();
  const { data: task, isLoading } = useTask(taskId);
  const { data: updates } = useTaskUpdates(taskId);
  const updateStatus = useUpdateTaskStatus(taskId);
  const addNote = useAddTaskNote(taskId);
  const [note, setNote] = useState("");

  if (isLoading || !task) {
    return <p className="text-sm text-muted-foreground">Yükleniyor...</p>;
  }

  const coordinatorCanIntervene =
    user.role === Role.KOORDINATOR &&
    (task.status === Status.GECIKTI || task.priority === Priority.KRITIK);

  const canChangeStatus =
    user.role === Role.MERKEZ_OPERASYON ||
    (user.role === Role.IL_SORUMLUSU && task.assignee.id === user.id) ||
    coordinatorCanIntervene;
  const canReassign = user.role === Role.MERKEZ_OPERASYON;
  const canAddNote =
    user.role === Role.MERKEZ_OPERASYON ||
    user.role === Role.KOORDINATOR ||
    (user.role === Role.IL_SORUMLUSU && task.assignee.id === user.id);

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={basePath}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Listeye dön
      </Link>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>{task.title}</CardTitle>
            {task.description && (
              <p className="mt-1 text-sm text-muted-foreground">{task.description}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            <TaskStatusBadge status={task.status} />
            <TaskDeadlineBadge isDueSoon={task.isDueSoon} daysUntilDue={task.daysUntilDue} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <Info label="İl" value={task.province.name} />
            <Info label="Sorumlu" value={task.assignee.fullName} />
            <Info label="Dönem" value={task.term.name} />
            <Info label="Termin" value={formatDate(task.dueDate)} />
            <Info label="Oluşturan" value={task.creator.fullName} />
            <Info
              label="Öncelik"
              value={<TaskPriorityBadge priority={task.priority} />}
            />
          </div>
        </CardContent>
      </Card>

      {(canChangeStatus || canReassign) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Görev Yönetimi</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
            {canChangeStatus && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Durumu güncelle
                </label>
                <select
                  className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                  value={task.status}
                  disabled={updateStatus.isPending}
                  onChange={(e) =>
                    updateStatus.mutate({ status: e.target.value as (typeof MANUAL_STATUS_OPTIONS)[number] })
                  }
                >
                  {task.status && !MANUAL_STATUS_OPTIONS.includes(task.status) && (
                    <option value={task.status}>{STATUS_LABELS[task.status]}</option>
                  )}
                  {MANUAL_STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {canReassign && <ReassignTaskForm taskId={task.id} currentAssigneeId={task.assignee.id} />}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">İlerleme Notları ve Geçmiş</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {canAddNote && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                addNote.mutate(note, { onSuccess: () => setNote("") });
              }}
              className="flex flex-col gap-2"
            >
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="İlerleme notu ekleyin..."
                className="rounded-md border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button type="submit" size="sm" className="self-end" disabled={addNote.isPending}>
                Not Ekle
              </Button>
            </form>
          )}
          <TaskTimeline updates={updates ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

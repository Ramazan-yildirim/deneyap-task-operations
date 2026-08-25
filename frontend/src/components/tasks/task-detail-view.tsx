"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  MANUAL_STATUS_OPTIONS,
  Priority,
  Role,
  Status,
  STATUS_LABELS,
  PRIORITY_LABELS,
} from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskStatusBadge } from "./task-status-badge";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskDeadlineBadge } from "./task-deadline-badge";
import { TaskTimeline } from "./task-timeline";
import { ReassignTaskForm } from "./reassign-task-form";
import { EvidenceInput } from "./evidence-input";
import { TaskHistoryModal } from "./task-history-modal";
import {
  useAddTaskNote,
  useTask,
  useTaskUpdates,
  useUpdateTaskStatus,
  useUpdateTaskPriority,
} from "@/hooks/use-tasks";
import { formatDate } from "@/lib/utils";

export function TaskDetailView({ taskId, basePath }: { taskId: string; basePath: string }) {
  const user = useSession();
  const { data: task, isLoading } = useTask(taskId);
  const { data: updates } = useTaskUpdates(taskId);
  const updateStatus = useUpdateTaskStatus(taskId);
  const updatePriority = useUpdateTaskPriority(taskId);
  const addNote = useAddTaskNote(taskId);
  const [note, setNote] = useState("");
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [evidenceError, setEvidenceError] = useState("");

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
  const canChangePriority = user.role === Role.MERKEZ_OPERASYON || user.role === Role.KOORDINATOR;

  const showEvidenceInput = pendingStatus === Status.TAMAMLANDI;

  function handleStatusChange(newStatus: string) {
    setPendingStatus(newStatus);
    setEvidenceUrl("");
    setEvidenceError("");
    // TAMAMLANDI değilse hemen gönder
    if (newStatus !== Status.TAMAMLANDI) {
      updateStatus.mutate({ status: newStatus as (typeof MANUAL_STATUS_OPTIONS)[number] });
      setPendingStatus(null);
    }
  }

  function handleConfirmCompletion() {
    if (!evidenceUrl.trim()) {
      setEvidenceError("Lütfen bir kanıt linki giriniz.");
      return;
    }
    try {
      new URL(evidenceUrl);
    } catch {
      setEvidenceError("Geçerli bir URL giriniz (https://...).");
      return;
    }
    updateStatus.mutate(
      { status: Status.TAMAMLANDI, evidenceUrl },
      {
        onSuccess: () => {
          setPendingStatus(null);
          setEvidenceUrl("");
          setEvidenceError("");
        },
      },
    );
  }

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
            {(task as any).evidenceUrl && (
              <Info
                label="Kanıt Linki"
                value={
                  <a
                    href={(task as any).evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline text-sm"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Kanıt belgesi
                  </a>
                }
              />
            )}
          </div>
        </CardContent>
      </Card>

      {(canChangeStatus || canReassign || canChangePriority) && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-sm">Görev Yönetimi</CardTitle>
            <TaskHistoryModal taskId={taskId} taskTitle={task.title} />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
              {canChangeStatus && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Durumu güncelle
                  </label>
                  <select
                    className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                    value={pendingStatus ?? task.status}
                    disabled={updateStatus.isPending}
                    onChange={(e) => handleStatusChange(e.target.value)}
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

              {canChangePriority && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Önceliği güncelle
                  </label>
                  <select
                    className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                    value={task.priority}
                    disabled={updatePriority.isPending}
                    onChange={(e) =>
                      updatePriority.mutate({ priority: e.target.value as Priority })
                    }
                  >
                    {Object.values(Priority).map((priority) => (
                      <option key={priority} value={priority}>
                        {PRIORITY_LABELS[priority]}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {canReassign && <ReassignTaskForm taskId={task.id} currentAssigneeId={task.assignee.id} />}
            </div>

            {/* Kanıt Input — yalnızca TAMAMLANDI seçildiğinde */}
            {showEvidenceInput && (
              <div className="flex flex-col gap-3">
                <EvidenceInput
                  value={evidenceUrl}
                  onChange={setEvidenceUrl}
                  error={evidenceError}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleConfirmCompletion}
                    disabled={updateStatus.isPending}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {updateStatus.isPending ? "Kaydediliyor..." : "Tamamla ve Kaydet"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setPendingStatus(null);
                      setEvidenceUrl("");
                      setEvidenceError("");
                    }}
                  >
                    İptal
                  </Button>
                </div>
              </div>
            )}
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

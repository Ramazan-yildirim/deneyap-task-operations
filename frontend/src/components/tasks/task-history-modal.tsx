"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { History, X, CheckCircle2, Clock, AlertTriangle, Circle, User, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTaskHistory, TaskHistoryItem } from "@/hooks/use-tasks";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; Icon: React.ElementType }
> = {
  BEKLIYOR: {
    label: "Bekliyor",
    color: "text-slate-500",
    bg: "bg-slate-100 dark:bg-slate-800",
    Icon: Circle,
  },
  DEVAM_EDIYOR: {
    label: "Devam Ediyor",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950",
    Icon: Clock,
  },
  TAMAMLANDI: {
    label: "Tamamlandı",
    color: "text-emerald-500",
    bg: "bg-emerald-50 dark:bg-emerald-950",
    Icon: CheckCircle2,
  },
  GECIKTI: {
    label: "Gecikti",
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-950",
    Icon: AlertTriangle,
  },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Istanbul",
  });
}

function TimelineItem({ item, isLast }: { item: TaskHistoryItem; isLast: boolean }) {
  const config = STATUS_CONFIG[item.newStatus] ?? STATUS_CONFIG.BEKLIYOR;
  const { Icon } = config;
  const isSystem = !item.userId;

  return (
    <div className="flex gap-4">
      {/* Timeline çizgisi ve ikon */}
      <div className="flex flex-col items-center">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-border ${config.bg} shrink-0`}
        >
          <Icon className={`h-4 w-4 ${config.color}`} />
        </div>
        {!isLast && <div className="mt-1 w-px flex-1 bg-border" />}
      </div>

      {/* İçerik */}
      <div className={`flex-1 pb-6 ${isLast ? "" : ""}`}>
        <div className="rounded-lg border border-border bg-card p-3 shadow-sm">
          {/* Başlık satırı */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {item.oldStatus && (
              <>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CONFIG[item.oldStatus]?.bg ?? ""} ${STATUS_CONFIG[item.oldStatus]?.color ?? ""}`}
                >
                  {STATUS_CONFIG[item.oldStatus]?.label ?? item.oldStatus}
                </span>
                <span className="text-muted-foreground text-xs">→</span>
              </>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${config.bg} ${config.color}`}
            >
              {config.label}
            </span>
          </div>

          {/* Not */}
          {item.note && (
            <p className="text-sm text-foreground mb-2">{item.note}</p>
          )}

          {/* Alt bilgi */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              {isSystem ? (
                <>
                  <Bot className="h-3 w-3" />
                  Otomatik Sistem
                </>
              ) : (
                <>
                  <User className="h-3 w-3" />
                  {item.userFullName ?? "Bilinmiyor"}
                </>
              )}
            </span>
            <span>{formatDate(item.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TaskHistoryModalProps {
  taskId: string;
  taskTitle?: string;
}

export function TaskHistoryModal({ taskId, taskTitle }: TaskHistoryModalProps) {
  const [open, setOpen] = useState(false);
  const { data: history, isLoading } = useTaskHistory(open ? taskId : "");

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <History className="h-4 w-4" />
          Geçmişi Gör
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-in fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg max-h-[80vh] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background p-0 shadow-2xl animate-in fade-in slide-in-from-bottom-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              <div>
                <Dialog.Title className="text-base font-semibold">Görev Geçmişi</Dialog.Title>
                {taskTitle && (
                  <p className="text-xs text-muted-foreground truncate max-w-[280px]">{taskTitle}</p>
                )}
              </div>
            </div>
            <Dialog.Close asChild>
              <button className="rounded-md p-1.5 hover:bg-muted transition-colors" aria-label="Kapat">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* İçerik */}
          <div className="overflow-y-auto max-h-[calc(80vh-72px)] px-6 py-5">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : !history || history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
                <History className="h-12 w-12 opacity-30" />
                <p className="text-sm">Henüz kayıt bulunmuyor.</p>
              </div>
            ) : (
              <div className="flex flex-col">
                {history.map((item, i) => (
                  <TimelineItem key={item.id} item={item} isLast={i === history.length - 1} />
                ))}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

"use client";

import { BellRing, Check, ExternalLink } from "lucide-react";
import Link from "next/link";
import { Role } from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { useMarkNotificationRead, useNotifications } from "@/hooks/use-notifications";
import { cn, formatDateTime } from "@/lib/utils";

export default function BildirimlerPage() {
  const user = useSession();
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();

  function taskPath(taskId: string): string {
    const base = user.role === Role.IL_SORUMLUSU ? "/gorevlerim" : "/gorevler";
    return `${base}/${taskId}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bildirim Merkezi"
        description="Termin, görev durumu ve operasyon güncellemelerini tek akışta takip edin."
      />

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-xl border border-border bg-card" aria-label="Bildirimler yükleniyor" />
      ) : notifications && notifications.length > 0 ? (
        <ul className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {notifications.map((notification) => {
            const href = notification.taskId ? taskPath(notification.taskId) : null;
            return (
              <li
                key={notification.id}
                className={cn(
                  "flex items-start justify-between gap-4 border-b border-border/75 p-4 last:border-b-0 sm:p-5",
                  !notification.isRead && "bg-secondary/55",
                )}
              >
                <div className="flex min-w-0 flex-1 gap-3">
                  <span className={cn(
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    notification.isRead ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
                  )}>
                    <BellRing className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-6 text-foreground">{notification.message}</p>
                    <div className="mt-1 flex items-center gap-3">
                      <p className="text-xs text-muted-foreground">{formatDateTime(notification.createdAt)}</p>
                      {href && (
                        <Link
                          href={href}
                          onClick={() => { if (!notification.isRead) markRead.mutate(notification.id); }}
                          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Göreve git
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
                {!notification.isRead ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markRead.mutate(notification.id)}
                    className="shrink-0 text-primary"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Okundu</span>
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <BellRing className="h-5 w-5" />
          </span>
          <p className="mt-4 text-sm font-semibold text-foreground">Henüz bildirim yok</p>
          <p className="mt-1 text-xs text-muted-foreground">Yeni operasyon güncellemeleri burada görünecek.</p>
        </div>
      )}
    </div>
  );
}

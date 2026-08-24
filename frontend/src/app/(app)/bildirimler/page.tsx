"use client";

import { useMarkNotificationRead, useNotifications } from "@/hooks/use-notifications";
import { formatDateTime, cn } from "@/lib/utils";

export default function BildirimlerPage() {
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold text-foreground">Bildirimler</h1>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Yükleniyor...</p>
      ) : notifications && notifications.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={cn(
                "flex items-start justify-between gap-4 rounded-md border border-border bg-card p-4",
                !n.isRead && "border-blue-200 bg-blue-50",
              )}
            >
              <div>
                <p className="text-sm text-foreground">{n.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDateTime(n.createdAt)}
                </p>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => markRead.mutate(n.id)}
                  className="whitespace-nowrap text-xs font-medium text-primary hover:underline"
                >
                  Okundu işaretle
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Henüz bildirim yok.</p>
      )}
    </div>
  );
}

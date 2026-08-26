"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Bell } from "lucide-react";
import Link from "next/link";
import { Role } from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import {
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from "@/hooks/use-notifications";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function NotificationDropdown() {
  const user = useSession();
  const { data: unread } = useUnreadNotificationCount();
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationRead();

  const count = unread?.count ?? 0;
  const items = notifications?.slice(0, 8) ?? [];

  /** Rolüne göre görev detay path'i döner */
  function taskPath(taskId: string): string {
    const base = user.role === Role.IL_SORUMLUSU ? "/gorevlerim" : "/gorevler";
    return `${base}/${taskId}`;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted"
          aria-label="Bildirimler"
        >
          <Bell className="h-4 w-4" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-80 rounded-md border border-border bg-card p-1 shadow-md"
        >
          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
            Bildirimler
          </div>
          {items.length === 0 && (
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">
              Henüz bildirim yok.
            </p>
          )}
          <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto">
            {items.map((n) => {
              const href = n.taskId ? taskPath(n.taskId) : null;
              const content = (
                <>
                  <p className="text-foreground">{n.message}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateTime(n.createdAt)}
                  </p>
                </>
              );
              return (
                <DropdownMenu.Item
                  key={n.id}
                  asChild={!!href}
                  onSelect={() => {
                    if (!n.isRead) markRead.mutate(n.id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-md px-2 py-2 text-sm outline-none hover:bg-muted",
                    !n.isRead && "bg-blue-50",
                  )}
                >
                  {href ? (
                    <Link href={href}>{content}</Link>
                  ) : (
                    <div>{content}</div>
                  )}
                </DropdownMenu.Item>
              );
            })}
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item asChild>
            <Link
              href="/bildirimler"
              className="block cursor-pointer rounded-md px-2 py-2 text-center text-sm text-primary outline-none hover:bg-muted"
            >
              Tüm bildirimleri gör
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

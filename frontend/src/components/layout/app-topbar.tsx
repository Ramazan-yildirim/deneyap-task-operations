"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useSession } from "@/components/auth/session-provider";
import { NotificationDropdown } from "@/components/notifications/notification-dropdown";
import { Button } from "@/components/ui/button";

function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function AppTopbar() {
  const user = useSession();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-border bg-card">
      <div className="brand-gradient h-0.5 w-full" aria-hidden />
      <div className="flex h-14 items-center justify-between px-5">
        <div />
        <div className="flex items-center gap-4">
          <NotificationDropdown />
          <div className="flex items-center gap-2.5">
            <div className="brand-gradient flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white">
              {initials(user.fullName)}
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-medium text-foreground">{user.fullName}</span>
              {user.province && (
                <span className="text-xs text-muted-foreground">{user.province.name}</span>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Çıkış yap">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}

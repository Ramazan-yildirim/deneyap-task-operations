"use client";

import { LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/components/auth/session-provider";
import { BrandMark } from "@/components/layout/brand-mark";
import { NotificationDropdown } from "@/components/notifications/notification-dropdown";
import { Button } from "@/components/ui/button";

function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function pageTitle(pathname: string) {
  if (pathname.startsWith("/gorevlerim")) return "Görevlerim";
  if (pathname.startsWith("/gorevler")) return "Görev Yönetimi";
  if (pathname.startsWith("/raporlar")) return "Raporlar ve Analiz";
  if (pathname.startsWith("/bildirimler")) return "Bildirim Merkezi";
  return "Operasyon Merkezi";
}

export function AppTopbar() {
  const user = useSession();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/95 backdrop-blur-md">
      <div className="brand-spectrum h-1 w-full" aria-hidden />
      <div className="flex h-[4rem] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <BrandMark size="sm" className="lg:hidden" />
          <div className="hidden min-w-0 lg:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">T3 VAKFI &middot; DENEYAP TÜRKİYE</p>
            <h1 className="truncate text-lg font-bold tracking-tight text-navy">{pageTitle(pathname)}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <NotificationDropdown />
          <div className="hidden h-7 w-px bg-border sm:block" aria-hidden />
          <div className="flex items-center gap-2.5">
            <div className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm ring-2 ring-primary/20">
              {initials(user.fullName)}
            </div>
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="max-w-44 truncate text-sm font-semibold text-foreground">{user.fullName}</span>
              <span className="text-[11px] font-medium text-muted-foreground">{user.province?.name ?? "Genel Merkez Operasyon"}</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Çıkış yap" title="Çıkış yap" className="hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}


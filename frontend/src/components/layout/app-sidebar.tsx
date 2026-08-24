"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROLE_LABELS } from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import { BrandMark, FoundationLogo } from "@/components/layout/brand-mark";
import { NAV_ITEMS_BY_ROLE } from "@/lib/constants/nav";
import { cn } from "@/lib/utils";

function isRouteActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar() {
  const user = useSession();
  const pathname = usePathname();
  const navItems = NAV_ITEMS_BY_ROLE[user.role];

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[17.5rem] shrink-0 flex-col overflow-hidden bg-navy text-navy-foreground lg:flex">
        <div className="tech-grid absolute inset-0 opacity-70" aria-hidden />
        <div className="brand-spectrum relative h-1 w-full shrink-0" aria-hidden />

        <div className="relative border-b border-white/10 px-5 py-5">
          <BrandMark inverse />
        </div>

        <nav className="relative flex flex-1 flex-col gap-1.5 px-3 py-6">
          <span className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
            Çalışma Alanı
          </span>
          {navItems.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all",
                  active
                    ? "bg-white text-navy shadow-lg shadow-black/10"
                    : "text-white/68 hover:bg-white/8 hover:text-white",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-3 left-0 w-0.5 rounded-full transition-colors",
                    active ? "bg-primary" : "bg-transparent",
                  )}
                />
                <Icon className={cn("h-5 w-5", active ? "text-primary" : "text-white/55 group-hover:text-gold")} strokeWidth={1.9} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="relative space-y-3 border-t border-white/10 p-4">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-white/7 px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.14em] text-white/40">Aktif Rol</p>
              <p className="truncate text-xs font-semibold text-white/85">{ROLE_LABELS[user.role]}</p>
            </div>
            <span className="h-2 w-2 shrink-0 rounded-full bg-sky ring-4 ring-sky/10" />
          </div>
          <FoundationLogo className="h-12 w-full rounded-lg px-3" />
        </div>
      </aside>

      <nav className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-2xl border border-white/15 bg-navy/96 p-1.5 shadow-2xl shadow-navy/25 backdrop-blur lg:hidden">
        {navItems.map((item) => {
          const active = isRouteActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-20 flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold transition-colors",
                active ? "bg-white text-navy" : "text-white/65",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "text-primary")} strokeWidth={2} />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

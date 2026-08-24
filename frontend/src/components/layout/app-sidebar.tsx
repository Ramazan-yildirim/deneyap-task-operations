"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROLE_LABELS } from "@deneyap/shared-types";
import { useSession } from "@/components/auth/session-provider";
import { BrandIcon } from "@/components/layout/brand-mark";
import { NAV_ITEMS_BY_ROLE } from "@/lib/constants/nav";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const user = useSession();
  const pathname = usePathname();
  const navItems = NAV_ITEMS_BY_ROLE[user.role];

  return (
    <aside className="flex h-screen w-60 flex-col bg-navy text-navy-foreground">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
        <BrandIcon className="h-9 w-9" />
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold tracking-tight">DENEYAP</span>
          <span className="text-[11px] text-white/60">Görev Takip</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isActive ? "bg-gold" : "bg-transparent",
                )}
                aria-hidden
              />
              <Icon className="h-4 w-4" strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-4 py-3">
        <span className="inline-flex items-center rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-white/80">
          {ROLE_LABELS[user.role]}
        </span>
      </div>
    </aside>
  );
}

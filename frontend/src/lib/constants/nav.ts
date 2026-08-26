import { BarChart3, Bell, ClipboardList, ListChecks, Layers, type LucideIcon } from "lucide-react";
import { Role } from "@deneyap/shared-types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS_BY_ROLE: Record<Role, NavItem[]> = {
  [Role.MERKEZ_OPERASYON]: [
    { href: "/gorevler", label: "Görevler", icon: ClipboardList },
    { href: "/talepler", label: "Talepler", icon: Layers },
    { href: "/raporlar", label: "Raporlar", icon: BarChart3 },
    { href: "/bildirimler", label: "Bildirimler", icon: Bell },
  ],
  [Role.IL_SORUMLUSU]: [
    { href: "/gorevlerim", label: "Görevlerim", icon: ListChecks },
    { href: "/bildirimler", label: "Bildirimler", icon: Bell },
  ],
  [Role.KOORDINATOR]: [
    { href: "/gorevler", label: "Görevler", icon: ClipboardList },
    { href: "/talepler", label: "Talepler", icon: Layers },
    { href: "/raporlar", label: "Raporlar", icon: BarChart3 },
    { href: "/bildirimler", label: "Bildirimler", icon: Bell },
  ],
  [Role.YETKILI_YONETICI]: [
    { href: "/raporlar", label: "Raporlar", icon: BarChart3 },
    { href: "/bildirimler", label: "Bildirimler", icon: Bell },
  ],
};

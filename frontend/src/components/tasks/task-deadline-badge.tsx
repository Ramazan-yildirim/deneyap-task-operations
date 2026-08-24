import { Badge } from "@/components/ui/badge";
import { DUE_SOON_BADGE_CLASSNAME } from "@/lib/constants/status";

/**
 * Bu bir durum değil, zamana bağlı bir uyarı katmanı: yaklaşan (henüz gecikmemiş) terminler
 * için status rozetinin yanında ek olarak gösterilir. Hesaplama backend'den gelir
 * (`isDueSoon` / `daysUntilDue`) — frontend sadece gösterir.
 */
export function TaskDeadlineBadge({
  isDueSoon,
  daysUntilDue,
}: {
  isDueSoon: boolean;
  daysUntilDue: number;
}) {
  if (!isDueSoon) return null;

  const label =
    daysUntilDue <= 0
      ? "Bugün son gün"
      : daysUntilDue === 1
        ? "Yarın son gün"
        : `${daysUntilDue} gün kaldı`;

  return <Badge className={DUE_SOON_BADGE_CLASSNAME}>{label}</Badge>;
}

import { Role } from "@deneyap/shared-types";

/** Giriş sonrası her rolün varsayılan olarak yönlendirileceği sayfa. */
export const ROLE_HOME_ROUTE: Record<Role, string> = {
  [Role.MERKEZ_OPERASYON]: "/gorevler",
  [Role.IL_SORUMLUSU]: "/gorevlerim",
  [Role.KOORDINATOR]: "/gorevler?durum=GECIKTI",
  [Role.YETKILI_YONETICI]: "/raporlar",
};

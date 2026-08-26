/**
 * Backend (Prisma enum'ları) ve frontend arasında paylaşılan tip/enum tanımları.
 * Bu paket sadece düz TypeScript içerir — NestJS/Prisma/React bağımlılığı yoktur,
 * böylece her iki taraf da doğrudan kaynağı import edebilir (build adımı gerekmez).
 *
 * ÖNEMLİ: Buradaki değerler backend/prisma/schema.prisma ile birebir aynı kalmalıdır
 * (isim ve sıra). Biri değişirse diğeri de güncellenmelidir.
 *
 * Bilinçli olarak gerçek TypeScript `enum` değil, "as const" nesne + union tip kalıbı
 * kullanılıyor: Prisma Client de kendi (nominal olarak ayrı) enum'larını üretiyor ve iki
 * gerçek enum birbirine cast'siz atanamıyor. Union tip kullanmak, Prisma'dan gelen
 * değerlerin (örn. `user.role`) backend mapper'larında cast'e ihtiyaç duymadan bu
 * DTO tiplerine akmasını sağlıyor; ters yönde (bu tipten Prisma'nın `data`/`where`
 * alanlarına) yalnızca tek bir `as` cast'i yeterli oluyor.
 */

export const Role = {
  MERKEZ_OPERASYON: "MERKEZ_OPERASYON",
  IL_SORUMLUSU: "IL_SORUMLUSU",
  KOORDINATOR: "KOORDINATOR",
  YETKILI_YONETICI: "YETKILI_YONETICI",
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const Priority = {
  DUSUK: "DUSUK",
  NORMAL: "NORMAL",
  YUKSEK: "YUKSEK",
  KRITIK: "KRITIK",
} as const;
export type Priority = (typeof Priority)[keyof typeof Priority];

export const Status = {
  BEKLIYOR: "BEKLIYOR",
  DEVAM_EDIYOR: "DEVAM_EDIYOR",
  TAMAMLANDI: "TAMAMLANDI",
  GECIKTI: "GECIKTI",
} as const;
export type Status = (typeof Status)[keyof typeof Status];

export const NotificationType = {
  GOREV_ATANDI: "GOREV_ATANDI",
  DURUM_DEGISTI: "DURUM_DEGISTI",
  NOT_EKLENDI: "NOT_EKLENDI",
  TERMIN_YAKLASIYOR: "TERMIN_YAKLASIYOR",
  TERMIN_GECTI: "TERMIN_GECTI",
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const ROLE_LABELS: Record<Role, string> = {
  [Role.MERKEZ_OPERASYON]: "Merkez Operasyon Ekibi",
  [Role.IL_SORUMLUSU]: "İl Sorumlusu",
  [Role.KOORDINATOR]: "Koordinatör",
  [Role.YETKILI_YONETICI]: "Yetkili Yönetici",
};

export const STATUS_LABELS: Record<Status, string> = {
  [Status.BEKLIYOR]: "Bekliyor",
  [Status.DEVAM_EDIYOR]: "Devam Ediyor",
  [Status.TAMAMLANDI]: "Tamamlandı",
  [Status.GECIKTI]: "Gecikti",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  [Priority.DUSUK]: "Düşük",
  [Priority.NORMAL]: "Normal",
  [Priority.YUKSEK]: "Yüksek",
  [Priority.KRITIK]: "Kritik",
};

/** Kullanıcının manuel olarak seçebileceği durumlar — GECIKTI sadece sistem (overdue job) tarafından atanır. */
export const MANUAL_STATUS_OPTIONS: Status[] = [
  Status.BEKLIYOR,
  Status.DEVAM_EDIYOR,
  Status.TAMAMLANDI,
];

export interface ProvinceDto {
  id: string;
  code: number;
  name: string;
}

export interface TermDto {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface UserSummaryDto {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  province: ProvinceDto | null;
}

export interface SessionUserDto {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  province: ProvinceDto | null;
}

export interface TaskUpdateDto {
  id: string;
  taskId: string;
  /** Null ise bu kayıt bir insan tarafından değil, otomatik gecikme tespiti job'ı tarafından oluşturulmuştur. */
  author: UserSummaryDto | null;
  note: string | null;
  statusFrom: Status | null;
  statusTo: Status | null;
  createdAt: string;
}

export interface TaskDto {
  id: string;
  title: string;
  description: string | null;
  province: ProvinceDto;
  assignee: UserSummaryDto;
  creator: UserSummaryDto;
  term: TermDto;
  priority: Priority;
  status: Status;
  dueDate: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  featureId?: string | null;
  parentId?: string | null;
  feature?: {
    id: string;
    title: string;
    epic?: {
      id: string;
      title: string;
      demand?: {
        id: string;
        title: string;
      };
    };
  } | null;
  /** İl sorumlusunun görevi tamamlarken sunduğu kanıt linki (Drive/Docs URL veya dosya URL). */
  evidenceUrl?: string | null;
  /** Backend tarafında hesaplanır: termine kalan gün negatifse geçmiş demektir. */
  daysUntilDue: number;
  isDueSoon: boolean;
}

export interface NotificationDto {
  id: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
  taskId: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardSummaryDto {
  totalTasks: number;
  byStatus: Record<Status, number>;
  overdueCount: number;
  dueSoonCount: number;
  completionRate: number;
}

export interface DemandDto {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  creator: UserSummaryDto;
  createdAt: string;
  updatedAt: string;
}

export interface EpicDto {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  demandId: string;
  creator: UserSummaryDto;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureDto {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  epicId: string;
  creator: UserSummaryDto;
  createdAt: string;
  updatedAt: string;
}

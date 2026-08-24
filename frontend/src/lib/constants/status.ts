import { Priority, Status } from "@deneyap/shared-types";

export const STATUS_CONFIG: Record<Status, { label: string; className: string }> = {
  [Status.BEKLIYOR]: {
    label: "Bekliyor",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  [Status.DEVAM_EDIYOR]: {
    label: "Devam Ediyor",
    className: "bg-blue-100 text-blue-700 border-blue-200",
  },
  [Status.TAMAMLANDI]: {
    label: "Tamamlandı",
    className: "bg-green-100 text-green-700 border-green-200",
  },
  [Status.GECIKTI]: {
    label: "Gecikti",
    className: "bg-red-100 text-red-700 border-red-200",
  },
};

export const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  [Priority.DUSUK]: {
    label: "Düşük",
    className: "bg-slate-50 text-slate-600 border-slate-200",
  },
  [Priority.NORMAL]: {
    label: "Normal",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  [Priority.YUKSEK]: {
    label: "Yüksek",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  [Priority.KRITIK]: {
    label: "Kritik",
    className: "bg-red-600 text-white border-red-600",
  },
};

export const DUE_SOON_BADGE_CLASSNAME = "bg-amber-100 text-amber-800 border-amber-200";

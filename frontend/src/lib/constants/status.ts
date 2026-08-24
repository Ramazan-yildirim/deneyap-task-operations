import { Priority, Status } from "@deneyap/shared-types";

export const STATUS_CONFIG: Record<Status, { label: string; className: string }> = {
  [Status.BEKLIYOR]: {
    label: "Bekliyor",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  [Status.DEVAM_EDIYOR]: {
    label: "Devam Ediyor",
    className: "bg-sky-50 text-sky-700 border-sky-200 font-medium",
  },
  [Status.TAMAMLANDI]: {
    label: "Tamamlandı",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 font-medium",
  },
  [Status.GECIKTI]: {
    label: "Gecikti",
    className: "bg-red-50 text-[#d6202f] border-red-200 font-semibold",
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
    className: "bg-amber-50 text-amber-700 border-amber-200 font-medium",
  },
  [Priority.KRITIK]: {
    label: "Kritik",
    className: "bg-[#d6202f] text-white border-[#d6202f] shadow-xs font-semibold",
  },
};

export const DUE_SOON_BADGE_CLASSNAME = "bg-amber-50 text-amber-800 border-amber-200";


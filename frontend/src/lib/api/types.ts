/**
 * Backend'in rapor endpoint'lerine özel, shared-types paketine taşınmayan küçük şekiller
 * (bkz. backend/src/reports/reports.service.ts).
 */
export interface ProvinceBreakdownRow {
  provinceId: string;
  provinceName: string;
  total: number;
  overdueCount: number;
  completedCount: number;
}

export interface TermBreakdownRow {
  termId: string;
  termName: string;
  total: number;
  overdueCount: number;
  completedCount: number;
}

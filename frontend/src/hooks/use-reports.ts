import { useQuery } from "@tanstack/react-query";
import { DashboardSummaryDto, TaskDto } from "@deneyap/shared-types";
import { apiClient } from "@/lib/api/client";
import { queryKeys } from "@/query/query-keys";
import { ProvinceBreakdownRow, TermBreakdownRow } from "@/lib/api/types";

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.reports.summary(),
    queryFn: () => apiClient.get<DashboardSummaryDto>("/reports/dashboard-summary"),
    refetchInterval: 60_000,
  });
}

export function useOverdueTasks() {
  return useQuery({
    queryKey: queryKeys.reports.overdue(),
    queryFn: () => apiClient.get<TaskDto[]>("/reports/overdue"),
  });
}

export function useProvinceBreakdown() {
  return useQuery({
    queryKey: queryKeys.reports.byProvince(),
    queryFn: () => apiClient.get<ProvinceBreakdownRow[]>("/reports/by-province"),
  });
}

export function useTermBreakdown() {
  return useQuery({
    queryKey: queryKeys.reports.byTerm(),
    queryFn: () => apiClient.get<TermBreakdownRow[]>("/reports/by-term"),
  });
}

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export interface MapStatItem {
  provinceId: string;
  provinceName: string;
  totalTasks: number;
  completedTasks: number;
  delayedTasks: number;
  /** -1 ise hiç görev yok (haritada nötr/gri gösterilir) */
  successRate: number;
}

export function useMapStats() {
  return useQuery({
    queryKey: ["provinces", "map-stats"],
    queryFn: () => apiClient.get<MapStatItem[]>("/provinces/map-stats"),
    staleTime: 60 * 1000, // 1 dakika cache
  });
}

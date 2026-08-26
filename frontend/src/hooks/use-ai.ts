import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export function useGenerateTaskDescription() {
  return useMutation({
    mutationFn: async (title: string) => {
      const res = await apiClient.post<{ description: string }>("/ai/generate-description", { title });
      return res.description;
    },
  });
}

export function useAnalyzeReport() {
  return useMutation({
    mutationFn: async (reportData: {
      totalTasks: number;
      completionRate: number;
      overdueCount: number;
      dueSoonCount: number;
      byStatus: Record<string, number>;
      topOverdueProvinces: { name: string; overdueCount: number }[];
    }) => {
      const res = await apiClient.post<{ analysis: string }>("/ai/analyze-report", { reportData });
      return res.analysis;
    },
  });
}

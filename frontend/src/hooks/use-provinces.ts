import { useQuery } from "@tanstack/react-query";
import { ProvinceDto } from "@deneyap/shared-types";
import { apiClient } from "@/lib/api/client";
import { queryKeys } from "@/query/query-keys";

export function useProvinces() {
  return useQuery({
    queryKey: queryKeys.provinces.list(),
    queryFn: () => apiClient.get<ProvinceDto[]>("/provinces"),
    staleTime: 60 * 60_000,
  });
}

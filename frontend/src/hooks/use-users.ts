import { useQuery } from "@tanstack/react-query";
import { Role, UserSummaryDto } from "@deneyap/shared-types";
import { apiClient } from "@/lib/api/client";
import { queryKeys } from "@/query/query-keys";

export function useUsers(filters: { role?: Role; provinceId?: string } = {}) {
  const params = new URLSearchParams();
  if (filters.role) params.set("role", filters.role);
  if (filters.provinceId) params.set("provinceId", filters.provinceId);
  const query = params.toString();

  return useQuery({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => apiClient.get<UserSummaryDto[]>(`/users${query ? `?${query}` : ""}`),
  });
}

export function useProvinceResponsibles() {
  return useUsers({ role: Role.IL_SORUMLUSU });
}

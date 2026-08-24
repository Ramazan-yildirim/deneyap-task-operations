import { useQuery } from "@tanstack/react-query";
import { TermDto } from "@deneyap/shared-types";
import { apiClient } from "@/lib/api/client";
import { queryKeys } from "@/query/query-keys";

export function useTerms() {
  return useQuery({
    queryKey: queryKeys.terms.list(),
    queryFn: () => apiClient.get<TermDto[]>("/terms"),
    staleTime: 10 * 60_000,
  });
}

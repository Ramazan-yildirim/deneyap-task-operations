import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  PaginatedResponse,
  Priority,
  Status,
  TaskDto,
  TaskUpdateDto,
} from "@deneyap/shared-types";
import { apiClient } from "@/lib/api/client";
import { queryKeys } from "@/query/query-keys";

export interface TaskFilters {
  status?: Status;
  priority?: Priority;
  provinceId?: string;
  assigneeId?: string;
  termId?: string;
  onlyOverdue?: boolean;
  page?: number;
  pageSize?: number;
}

function toSearchParams(filters: TaskFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: queryKeys.tasks.list(filters),
    queryFn: () =>
      apiClient.get<PaginatedResponse<TaskDto>>(`/tasks${toSearchParams(filters)}`),
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(id),
    queryFn: () => apiClient.get<TaskDto>(`/tasks/${id}`),
    enabled: Boolean(id),
  });
}

export function useTaskUpdates(id: string) {
  return useQuery({
    queryKey: queryKeys.tasks.updates(id),
    queryFn: () => apiClient.get<TaskUpdateDto[]>(`/tasks/${id}/updates`),
    enabled: Boolean(id),
  });
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  provinceId: string;
  assigneeId: string;
  termId: string;
  priority?: Priority;
  dueDate: string;
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => apiClient.post<TaskDto>("/tasks", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", "list"] });
      toast.success("Görev oluşturuldu ve atandı.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateTaskStatus(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { status: Status; note?: string }) =>
      apiClient.patch<TaskDto>(`/tasks/${taskId}/status`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Durum güncellendi.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useAddTaskNote(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (note: string) =>
      apiClient.post<TaskUpdateDto>(`/tasks/${taskId}/notes`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.updates(taskId) });
      toast.success("Not eklendi.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useReassignTask(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { assigneeId: string; provinceId?: string }) =>
      apiClient.patch<TaskDto>(`/tasks/${taskId}/reassign`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Görev yeniden atandı.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateTask(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      title?: string;
      description?: string;
      priority?: Priority;
      dueDate?: string;
    }) => apiClient.patch<TaskDto>(`/tasks/${taskId}`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Görev güncellendi.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

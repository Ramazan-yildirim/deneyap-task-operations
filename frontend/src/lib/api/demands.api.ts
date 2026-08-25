import { apiClient } from './client';
import { DemandDto, Status } from '@deneyap/shared-types';

export const demandsApi = {
  findAll: () => apiClient.get<DemandDto[]>('/demands'),
  findOne: (id: string) => apiClient.get<DemandDto>(`/demands/${id}`),
  create: (data: { title: string; description?: string }) => 
    apiClient.post<DemandDto>('/demands', data),
  update: (id: string, data: { title?: string; description?: string; status?: Status }) => 
    apiClient.patch<DemandDto>(`/demands/${id}`, data),
  remove: (id: string) => apiClient.delete<void>(`/demands/${id}`),
};

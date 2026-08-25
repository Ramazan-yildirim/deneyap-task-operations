import { apiClient } from './client';
import { EpicDto, Status } from '@deneyap/shared-types';

export const epicsApi = {
  findAll: (demandId?: string) => {
    const query = demandId ? `?demandId=${demandId}` : '';
    return apiClient.get<EpicDto[]>(`/epics${query}`);
  },
  findOne: (id: string) => apiClient.get<EpicDto>(`/epics/${id}`),
  create: (data: { title: string; description?: string; demandId: string }) => 
    apiClient.post<EpicDto>('/epics', data),
  update: (id: string, data: { title?: string; description?: string; status?: Status }) => 
    apiClient.patch<EpicDto>(`/epics/${id}`, data),
  remove: (id: string) => apiClient.delete<void>(`/epics/${id}`),
};

import { apiClient } from './client';
import { FeatureDto, Status } from '@deneyap/shared-types';

export const featuresApi = {
  findAll: (epicId?: string) => {
    const query = epicId ? `?epicId=${epicId}` : '';
    return apiClient.get<FeatureDto[]>(`/features${query}`);
  },
  findOne: (id: string) => apiClient.get<FeatureDto>(`/features/${id}`),
  create: (data: { title: string; description?: string; epicId: string }) => 
    apiClient.post<FeatureDto>('/features', data),
  update: (id: string, data: { title?: string; description?: string; status?: Status; epicId?: string }) => 
    apiClient.patch<FeatureDto>(`/features/${id}`, data),
  remove: (id: string) => apiClient.delete<void>(`/features/${id}`),
};

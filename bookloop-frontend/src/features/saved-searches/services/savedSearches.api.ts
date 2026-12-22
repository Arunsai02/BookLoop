import api from '../../../lib/axios';
import { CreateSavedSearchPayload, SavedSearch } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const savedSearchesApi = {
  getAll: async () => {
    const { data } = await api.get<ApiEnvelope<{ searches: SavedSearch[] }>>('/saved-searches');
    return data.data.searches;
  },
  create: async (payload: CreateSavedSearchPayload) => {
    const { data } = await api.post<ApiEnvelope<{ search: SavedSearch }>>('/saved-searches', payload);
    return data.data.search;
  },
  remove: async (id: string) => {
    await api.delete(`/saved-searches/${id}`);
  },
};

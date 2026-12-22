import api from '../../../lib/axios';
import { Listing, ListingsResponse, CreateListingPayload } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const listingsApi = {
  getAll: async (params: Record<string, string | number | undefined>) => {
    const { data } = await api.get<ApiEnvelope<ListingsResponse>>('/listings', { params });
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await api.get<ApiEnvelope<{ listing: Listing }>>(`/listings/${id}`);
    return data.data.listing;
  },
  create: async (payload: CreateListingPayload) => {
    const { data } = await api.post<ApiEnvelope<{ listing: Listing }>>('/listings', payload);
    return data.data.listing;
  },
  uploadCover: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post<ApiEnvelope<{ coverImageUrl: string }>>(
      '/listings/cover',
      formData
    );
    return data.data.coverImageUrl;
  },
  update: async (id: string, payload: Partial<CreateListingPayload>) => {
    const { data } = await api.patch<ApiEnvelope<{ listing: Listing }>>(`/listings/${id}`, payload);
    return data.data.listing;
  },
  remove: async (id: string) => {
    await api.delete(`/listings/${id}`);
  },
  getByUser: async (userId: string, browsing = false) => {
    const { data } = await api.get<ApiEnvelope<{ listings: Listing[] }>>(
      `/listings/user/${userId}`,
      { params: browsing ? { browsing: true } : undefined }
    );
    return data.data.listings;
  },
  getRelated: async (id: string) => {
    const { data } = await api.get<ApiEnvelope<{ listings: Listing[] }>>(`/listings/${id}/related`);
    return data.data.listings;
  },
};

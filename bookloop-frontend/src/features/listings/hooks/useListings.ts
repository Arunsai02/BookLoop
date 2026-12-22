import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listingsApi } from '../services/listings.api';

export interface ListingFilters {
  search?: string;
  genre?: string;
  type?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  city?: string;
  sort?: string;
  page?: number;
}

const LIMIT = 12;

export const useListings = (filters: ListingFilters) => {
  return useQuery({
    queryKey: ['listings', filters],
    queryFn: () => listingsApi.getAll({ ...filters, page: filters.page || 1, limit: LIMIT }),
    placeholderData: keepPreviousData,
    meta: { errorHandled: true },
  });
};

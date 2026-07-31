import { useInfiniteQuery } from '@tanstack/react-query';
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
}

const LIMIT = 12;

export const useListings = (filters: ListingFilters) => {
  return useInfiniteQuery({
    queryKey: ['listings', filters],
    queryFn: ({ pageParam = 1 }) =>
      listingsApi.getAll({ ...filters, page: pageParam, limit: LIMIT }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
    initialPageParam: 1,
  });
};

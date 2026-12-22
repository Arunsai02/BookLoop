import { useSearchParams } from 'react-router-dom';
import { useCallback, useMemo } from 'react';

export const useSearchFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedPage = Number(searchParams.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const filters = useMemo(
    () => {
      const requestedType = searchParams.get('type');
      return {
        search: searchParams.get('search') || undefined,
        genre: searchParams.get('genre') || undefined,
        type: requestedType === 'sell' || requestedType === 'exchange' ? requestedType : undefined,
        condition: searchParams.get('condition') || undefined,
        minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
        maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
        city: searchParams.get('city') || undefined,
        sort: searchParams.get('sort') || 'newest',
        page,
      };
    },
    [searchParams, page]
  );

  const updateFilter = useCallback(
    (key: string, value: string | undefined) => {
      const next = new URLSearchParams(searchParams);
      if (key !== 'page') next.delete('page');
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const clearFilters = useCallback(() => {
    const next = new URLSearchParams();
    const search = searchParams.get('search');
    if (search) next.set('search', search);
    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  return { filters, updateFilter, clearFilters };
};

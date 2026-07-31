import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { wishlistApi } from '../services/wishlist.api';
import { useAuth } from '../../auth/hooks/useAuth';

export const useWishlist = () => {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistApi.getAll,
    enabled: !!user,
  });

  const wishlistedIds = useMemo(
    () => new Set((query.data ?? []).map((entry) => entry.listing._id)),
    [query.data]
  );

  return { ...query, wishlistedIds };
};

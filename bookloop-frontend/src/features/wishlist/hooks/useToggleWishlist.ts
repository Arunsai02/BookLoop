import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { wishlistApi, WishlistEntry } from '../services/wishlist.api';
import { useAuth } from '../../auth/hooks/useAuth';

export const useToggleWishlist = (listingId: string, isWishlisted: boolean) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () =>
      isWishlisted ? wishlistApi.remove(listingId) : wishlistApi.add(listingId),

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });
      const previous = queryClient.getQueryData<WishlistEntry[]>(['wishlist']);

      queryClient.setQueryData<WishlistEntry[]>(['wishlist'], (old = []) => {
        if (isWishlisted) {
          return old.filter((entry) => entry.listing._id !== listingId);
        }
        return [
          ...old,
          { _id: `optimistic-${listingId}`, listing: { _id: listingId } as any, createdAt: new Date().toISOString() },
        ];
      });

      return { previous };
    },

    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['wishlist'], context?.previous);
      toast.error('Something went wrong — please try again');
    },

    onSuccess: () => {
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const toggle = () => {
    if (!user) {
      toast('Please sign in to save books', { icon: '🔒' });
      navigate('/login');
      return;
    }
    mutation.mutate();
  };

  return { toggle, isPending: mutation.isPending };
};

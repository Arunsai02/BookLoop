import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { listingsApi } from '../services/listings.api';

export const useDeleteListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => listingsApi.remove(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ['my-listings'] });
      const previous = queryClient.getQueryData(['my-listings']);

      queryClient.setQueryData(['my-listings'], (old: any) =>
        old ? old.filter((l: any) => l._id !== id) : old
      );

      return { previous };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['my-listings'], context?.previous);
      toast.error('Failed to delete listing');
    },
    onSuccess: () => {
      toast.success('Listing removed');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

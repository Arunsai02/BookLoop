import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { listingsApi } from '../services/listings.api';
import { CreateListingPayload } from '../types';

export const useUpdateListing = (id: string) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: Partial<CreateListingPayload>) => listingsApi.update(id, payload),
    onSuccess: (listing) => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
      toast.success('Listing updated');
      navigate(`/books/${listing._id}`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update listing');
    },
  });
};

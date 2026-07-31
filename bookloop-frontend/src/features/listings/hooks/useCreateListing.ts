import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { listingsApi } from '../services/listings.api';
import { CreateListingPayload } from '../types';

export const useCreateListing = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: CreateListingPayload) => listingsApi.create(payload),
    onSuccess: (listing) => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      toast.success('Listing published!');
      navigate(`/books/${listing._id}`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create listing');
    },
  });
};

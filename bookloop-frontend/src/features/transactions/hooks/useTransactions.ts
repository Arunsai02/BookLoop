import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { transactionsApi } from '../services/transactions.api';
import { FulfillmentMethod } from '../types';
import { useAuth } from '../../auth/hooks/useAuth';

const getErrorMessage = (error: unknown) =>
  (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) ||
  'Something went wrong. Please try again.';

export const useMyTransactions = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['transactions'],
    queryFn: transactionsApi.getMine,
    enabled: !!user,
  });
};

export const useTransactionActions = () => {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['listings'] });
    queryClient.invalidateQueries({ queryKey: ['public-profile'] });
  };

  const handleError = (error: unknown) => toast.error(getErrorMessage(error));

  const request = useMutation({
    mutationFn: ({ listingId, method, locationDetails }: {
      listingId: string;
      method: FulfillmentMethod;
      locationDetails: string;
    }) => transactionsApi.request(listingId, { method, locationDetails }),
    onSuccess: () => {
      refresh();
      toast.success('Request sent to the seller');
    },
    onError: handleError,
  });

  const accept = useMutation({
    mutationFn: transactionsApi.accept,
    onSuccess: () => {
      refresh();
      toast.success('Request accepted');
    },
    onError: handleError,
  });

  const updateFulfillment = useMutation({
    mutationFn: ({ id, method, locationDetails }: {
      id: string;
      method: FulfillmentMethod;
      locationDetails: string;
    }) => transactionsApi.updateFulfillment(id, { method, locationDetails }),
    onSuccess: () => {
      refresh();
      toast.success('Transaction details updated');
    },
    onError: handleError,
  });

  const confirmCompletion = useMutation({
    mutationFn: transactionsApi.confirmCompletion,
    onSuccess: (transaction) => {
      refresh();
      toast.success(
        transaction.status === 'completed'
          ? 'Transaction completed'
          : 'Completion recorded; waiting for the other participant'
      );
    },
    onError: handleError,
  });

  const review = useMutation({
    mutationFn: ({ id, rating, comment }: { id: string; rating: number; comment: string }) =>
      transactionsApi.review(id, rating, comment),
    onSuccess: () => {
      refresh();
      toast.success('Review submitted');
    },
    onError: handleError,
  });

  return { request, accept, updateFulfillment, confirmCompletion, review };
};

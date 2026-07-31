import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../../lib/axios';
import { ProfileFormValues } from '../schemas';

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ProfileFormValues) => {
      const { data } = await api.patch('/users/me', payload);
      return data.data.user;
    },
    onSuccess: () => {
      toast.success('Profile updated');
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
    },
    onError: () => toast.error('Failed to update profile'),
  });
};

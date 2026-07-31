import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/auth.api';
import { useAuth } from './useAuth';
import { RegisterPayload } from '../types';

export const useRegister = () => {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (data) => {
      setSession(data.user, data.accessToken);
      toast.success('Account created — welcome to BookLoop!');
      navigate('/dashboard', { replace: true });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Registration failed');
    },
  });
};

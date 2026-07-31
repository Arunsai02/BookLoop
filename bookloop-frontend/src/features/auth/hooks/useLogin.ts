import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../services/auth.api';
import { useAuth } from './useAuth';
import { LoginPayload } from '../types';

export const useLogin = () => {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (data) => {
      setSession(data.user, data.accessToken);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      const redirectTo = (location.state as { from?: Location })?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Login failed');
    },
  });
};

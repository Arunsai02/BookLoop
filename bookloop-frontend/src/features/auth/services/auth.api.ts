import api from '../../../lib/axios';
import { LoginPayload, RegisterPayload, AuthResponse, User } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const authApi = {
  register: async (payload: RegisterPayload) => {
    const { data } = await api.post<ApiEnvelope<AuthResponse>>('/auth/register', payload);
    return data.data;
  },
  login: async (payload: LoginPayload) => {
    const { data } = await api.post<ApiEnvelope<AuthResponse>>('/auth/login', payload);
    return data.data;
  },
  logout: async () => {
    await api.post('/auth/logout');
  },
  getMe: async () => {
    const { data } = await api.get<ApiEnvelope<{ user: User }>>('/auth/me');
    return data.data.user;
  },
};

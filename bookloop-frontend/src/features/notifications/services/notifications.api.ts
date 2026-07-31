import api from '../../../lib/axios';
import { AppNotification } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const notificationsApi = {
  getAll: async () => {
    const { data } = await api.get<
      ApiEnvelope<{ notifications: AppNotification[]; unreadCount: number }>
    >('/notifications');
    return data.data;
  },
  markAsRead: async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    await api.patch('/notifications/read-all');
  },
  remove: async (id: string) => {
    await api.delete(`/notifications/${id}`);
  },
};

import api from '../../../lib/axios';
import { Conversation, Message } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const chatApi = {
  getConversations: async () => {
    const { data } = await api.get<ApiEnvelope<{ conversations: Conversation[] }>>(
      '/messages/conversations'
    );
    return data.data.conversations;
  },
  startConversation: async (userId: string, listingId?: string) => {
    const { data } = await api.post<ApiEnvelope<{ conversation: Conversation }>>(
      '/messages/conversations',
      { userId, listingId }
    );
    return data.data.conversation;
  },
  getMessages: async (conversationId: string) => {
    const { data } = await api.get<ApiEnvelope<{ messages: Message[] }>>(
      `/messages/conversations/${conversationId}`
    );
    return data.data.messages;
  },
  sendMessage: async (conversationId: string, text: string) => {
    const { data } = await api.post<ApiEnvelope<{ message: Message }>>(
      `/messages/conversations/${conversationId}`,
      { text }
    );
    return data.data.message;
  },
  markAsRead: async (conversationId: string) => {
    await api.patch(`/messages/conversations/${conversationId}/read`);
  },
};

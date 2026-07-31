import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';
import { chatApi } from '../services/chat.api';
import { useConversationSocket } from './useSocket';
import { Message } from '../types';

export const useMessages = (conversationId: string | undefined) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => chatApi.getMessages(conversationId!),
    enabled: !!conversationId,
  });

  const handleNewMessage = useCallback(
    (message: Message) => {
      queryClient.setQueryData<Message[]>(['messages', conversationId], (old = []) => {
        if (old.some((m) => m._id === message._id)) return old;
        return [...old, message];
      });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    [conversationId, queryClient]
  );

  const { typingUser, emitTyping, emitStopTyping } = useConversationSocket(
    conversationId,
    handleNewMessage
  );

  const sendMutation = useMutation({
    mutationFn: (text: string) => chatApi.sendMessage(conversationId!, text),
    onSuccess: (message) => {
      queryClient.setQueryData<Message[]>(['messages', conversationId], (old = []) => [
        ...old,
        message,
      ]);
    },
  });

  return {
    ...query,
    sendMessage: sendMutation.mutate,
    isSending: sendMutation.isPending,
    typingUser,
    emitTyping,
    emitStopTyping,
  };
};

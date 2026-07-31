import { useEffect, useRef, useState } from 'react';
import { getSocket } from '../../../lib/socket';
import { Message } from '../types';

export const useConversationSocket = (
  conversationId: string | undefined,
  onNewMessage: (message: Message) => void
) => {
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!conversationId) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit('join_conversation', { conversationId });

    const handleNewMessage = (message: Message) => {
      if (message.conversation === conversationId) onNewMessage(message);
    };
    const handleTyping = ({ userId }: { userId: string }) => {
      setTypingUser(userId);
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => setTypingUser(null), 3000);
    };
    const handleStopTyping = () => setTypingUser(null);

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.emit('leave_conversation', { conversationId });
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
      clearTimeout(typingTimeout.current);
    };
  }, [conversationId, onNewMessage]);

  const emitTyping = () => {
    if (conversationId) getSocket()?.emit('typing', { conversationId });
  };
  const emitStopTyping = () => {
    if (conversationId) getSocket()?.emit('stop_typing', { conversationId });
  };

  return { typingUser, emitTyping, emitStopTyping };
};

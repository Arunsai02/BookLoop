import { useEffect, useRef, useState, FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useMessages } from '../hooks/useMessages';
import { useAuth } from '../../auth/hooks/useAuth';
import MessageBubble from './MessageBubble';

interface ChatWindowProps {
  conversationId: string;
}

const ChatWindow = ({ conversationId }: ChatWindowProps) => {
  const { user } = useAuth();
  const { data: messages, isLoading, sendMessage, isSending, typingUser, emitTyping, emitStopTyping } =
    useMessages(conversationId);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(text.trim());
    setText('');
    emitStopTyping();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <p className="text-sm text-gray-400 text-center">Loading messages...</p>
        ) : (
          messages?.map((msg) => (
            <MessageBubble key={msg._id} message={msg} isOwn={msg.sender._id === user?.id} />
          ))
        )}
        {typingUser && <p className="text-xs text-gray-400 italic">typing...</p>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 p-3 border-t border-gray-100 dark:border-neutral-800">
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            emitTyping();
          }}
          onBlur={emitStopTyping}
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-gray-300 dark:border-neutral-700 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary dark:bg-neutral-800"
        />
        <button
          type="submit"
          disabled={isSending || !text.trim()}
          className="btn-primary rounded-full p-2.5 disabled:opacity-50"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;

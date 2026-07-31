import { useQuery } from '@tanstack/react-query';
import { NavLink } from 'react-router-dom';
import { chatApi } from '../services/chat.api';
import { useAuth } from '../../auth/hooks/useAuth';
import EmptyState from '../../../components/common/EmptyState';
import { MessageCircle } from 'lucide-react';

const ConversationList = () => {
  const { user } = useAuth();
  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: chatApi.getConversations,
  });

  if (isLoading) {
    return (
      <div className="space-y-2 p-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 dark:bg-neutral-800 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!conversations || conversations.length === 0) {
    return <EmptyState icon={MessageCircle} title="No conversations yet" />;
  }

  return (
    <div className="divide-y divide-gray-100 dark:divide-neutral-800">
      {conversations.map((conv) => {
        const otherUser = conv.participants.find((p) => p._id !== user?.id);
        return (
          <NavLink
            key={conv._id}
            to={`/messages/${conv._id}`}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-neutral-800/50 transition-colors ${
                isActive ? 'bg-gray-50 dark:bg-neutral-800/50' : ''
              }`
            }
          >
            <img
              src={otherUser?.avatarUrl || '/placeholder-avatar.png'}
              alt={otherUser?.name}
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{otherUser?.name}</p>
              <p className="text-xs text-gray-500 truncate">
                {conv.lastMessage?.text || 'Say hello 👋'}
              </p>
            </div>
          </NavLink>
        );
      })}
    </div>
  );
};

export default ConversationList;

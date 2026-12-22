import { useParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import ConversationList from '../features/chat/components/ConversationList';
import ChatWindow from '../features/chat/components/ChatWindow';
import EmptyState from '../components/common/EmptyState';

const MessagesPage = () => {
  const { conversationId } = useParams<{ conversationId: string }>();

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark flex flex-col">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <div className="card grid grid-cols-1 md:grid-cols-[320px_1fr] h-[calc(100vh-140px)] overflow-hidden">
          <div className="border-r border-gray-100 dark:border-neutral-800 overflow-y-auto">
            <ConversationList />
          </div>
          <div className={conversationId ? 'block' : 'hidden md:block'}>
            {conversationId ? (
              <ChatWindow conversationId={conversationId} />
            ) : (
              <EmptyState
                icon={MessageCircle}
                title="Select a conversation"
                description="Choose a conversation from the list to start chatting."
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MessagesPage;

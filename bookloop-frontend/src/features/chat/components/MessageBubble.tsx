import { Message } from '../types';

const MessageBubble = ({ message, isOwn }: { message: Message; isOwn: boolean }) => (
  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
    <div
      className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm ${
        isOwn
          ? 'bg-primary text-white rounded-br-sm'
          : 'bg-gray-100 dark:bg-neutral-800 rounded-bl-sm'
      }`}
    >
      <p>{message.text}</p>
      <p className={`text-[10px] mt-0.5 ${isOwn ? 'text-white/70' : 'text-gray-400'}`}>
        {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  </div>
);

export default MessageBubble;

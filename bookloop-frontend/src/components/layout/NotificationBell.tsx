import { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../features/notifications/hooks/useNotifications';

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data, markAsRead, markAllAsRead } = useNotifications();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = data?.unreadCount ?? 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[10px] font-medium rounded-full h-4 w-4 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-neutral-900 rounded-xl shadow-card-hover border border-gray-100 dark:border-neutral-800 max-h-96 overflow-y-auto z-50">
          <div className="flex items-center justify-between p-3 border-b border-gray-100 dark:border-neutral-800">
            <h4 className="font-medium text-sm">Notifications</h4>
            {unreadCount > 0 && (
              <button onClick={() => markAllAsRead()} className="text-xs text-primary hover:underline">
                Mark all read
              </button>
            )}
          </div>

          {!data || data.notifications.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">You're all caught up 🎉</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-neutral-800">
              {data.notifications.map((n) => (
                <li key={n._id}>
                  <Link
                    to={
                      n.type === 'transaction_update'
                        ? '/transactions'
                        : n.type === 'message'
                          ? '/messages'
                          : n.relatedListing
                            ? `/books/${n.relatedListing._id}`
                            : '/messages'
                    }
                    onClick={() => !n.isRead && markAsRead(n._id)}
                    className={`block p-3 text-sm hover:bg-gray-50 dark:hover:bg-neutral-800/50 ${
                      !n.isRead ? 'bg-primary/5' : ''
                    }`}
                  >
                    <p className="text-gray-700 dark:text-gray-300">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

// frontend/src/components/NotificationBell.tsx
import { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications.js';

export function NotificationBell() {
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => { setOpen((o) => !o); if (unreadCount > 0) markAllRead(); }}
        className="relative p-1"
      >
        {/* Bell icon */}
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs
                           rounded-full w-4 h-4 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg
                         border z-50 max-h-96 overflow-y-auto">
          <div className="p-3 border-b flex justify-between items-center">
            <span className="font-semibold text-sm text-slate-700">Notifications</span>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500 p-4 text-center">No notifications</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id}
                   className={`p-3 border-b text-sm ${n.read ? 'bg-white' : 'bg-blue-50'}`}>
                <p className="font-medium text-slate-800">{n.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">{n.message}</p>
                <p className="text-slate-400 text-xs mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
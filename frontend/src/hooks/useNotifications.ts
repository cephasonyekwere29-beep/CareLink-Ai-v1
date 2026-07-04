// frontend/src/hooks/useNotifications.ts
import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client.js';
import { useAuth } from './useAuth.js';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetch = useCallback(async () => {
    if (!user) return;
    const res = await api.get('/notifications');
    setNotifications(res.data.notifications);
    setUnreadCount(res.data.unreadCount);
  }, [user]);

  useEffect(() => {
    fetch();
    // Poll every 30 seconds — simple substitute for WebSockets at this stage
    const interval = setInterval(fetch, 30_000);
    return () => clearInterval(interval);
  }, [fetch]);

  async function markAllRead() {
    await api.put('/notifications/read-all');
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return { notifications, unreadCount, markAllRead, refresh: fetch };
}
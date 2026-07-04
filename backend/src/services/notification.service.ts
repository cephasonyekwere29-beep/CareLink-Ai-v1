// src/services/notification.service.ts
import * as notifRepo from '../repositories/notification.repository.js';

export function createNotification(userId: string, title: string, message: string) {
  return notifRepo.createNotification(userId, title, message);
}

export async function getUserNotifications(userId: string) {
  const [notifications, unreadCount] = await Promise.all([
    notifRepo.findUserNotifications(userId),
    notifRepo.countUnread(userId),
  ]);
  return { notifications, unreadCount };
}

export function markRead(id: string, userId: string) {
  return notifRepo.markOneRead(id, userId);
}

export function markAllRead(userId: string) {
  return notifRepo.markAllRead(userId);
}
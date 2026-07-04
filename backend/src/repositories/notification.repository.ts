// src/repositories/notification.repository.ts
import { prisma } from './user.repository.js';

export function createNotification(userId: string, title: string, message: string) {
  return prisma.notification.create({ data: { userId, title, message } });
}

export function findUserNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
}

export function countUnread(userId: string) {
  return prisma.notification.count({ where: { userId, read: false } });
}

export function markOneRead(id: string, userId: string) {
  return prisma.notification.update({
    where: { id },
    data: { read: true },
  });
}

export function markAllRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}
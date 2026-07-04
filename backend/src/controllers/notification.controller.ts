// src/controllers/notification.controller.ts
import type { Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth.js';
import * as notifService from '../services/notification.service.js';

export async function getNotifications(req: AuthedRequest, res: Response) {
  const data = await notifService.getUserNotifications(req.user!.userId);
  res.status(200).json(data);
}

export async function markOneRead(req: AuthedRequest, res: Response) {
  await notifService.markRead(req.params.id, req.user!.userId);
  res.status(200).json({ message: 'Marked as read' });
}

export async function markAllRead(req: AuthedRequest, res: Response) {
  await notifService.markAllRead(req.user!.userId);
  res.status(200).json({ message: 'All marked as read' });
}
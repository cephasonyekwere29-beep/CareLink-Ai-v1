// src/routes/notification.routes.ts
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import * as notifController from '../controllers/notification.controller.js';

export const notificationRouter = Router();

notificationRouter.get('/', requireAuth, notifController.getNotifications);
notificationRouter.put('/:id/read', requireAuth, notifController.markOneRead);
notificationRouter.put('/read-all', requireAuth, notifController.markAllRead);
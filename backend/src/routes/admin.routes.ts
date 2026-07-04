import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';

export const adminRouter = Router();

adminRouter.get('/ping', requireAuth, requireRole('ADMIN'), (req, res) => {
  res.json({ message: 'Hello, admin.' });
});
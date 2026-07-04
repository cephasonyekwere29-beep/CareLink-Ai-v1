import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';

export const doctorRouter = Router();

doctorRouter.get('/ping', requireAuth, requireRole('DOCTOR'), (req, res) => {
  res.json({ message: 'Hello, doctor.' });
});
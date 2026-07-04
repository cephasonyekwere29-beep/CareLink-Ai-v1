import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';

export const patientRouter = Router();

patientRouter.get('/ping', requireAuth, requireRole('PATIENT'), (req, res) => {
  res.json({ message: 'Hello, patient.' });
});
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import * as dashboardController from '../controllers/dashboard.controller.js';

export const dashboardRouter = Router();

dashboardRouter.get(
  '/patient', requireAuth, requireRole('PATIENT'),
  dashboardController.patientDashboard
);
dashboardRouter.get(
  '/doctor', requireAuth, requireRole('DOCTOR'),
  dashboardController.doctorDashboard
);
dashboardRouter.get(
  '/admin', requireAuth, requireRole('ADMIN'),
  dashboardController.adminDashboard
);
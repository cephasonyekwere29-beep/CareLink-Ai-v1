import type { Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth.js';
import * as dashboardService from '../services/dashboard.service.js';

export async function patientDashboard(req: AuthedRequest, res: Response) {
  const data = await dashboardService.getPatientDashboard(req.user!.userId);
  res.status(200).json(data);
}

export async function doctorDashboard(req: AuthedRequest, res: Response) {
  const data = await dashboardService.getDoctorDashboard(req.user!.userId);
  res.status(200).json(data);
}

export async function adminDashboard(req: AuthedRequest, res: Response) {
  const data = await dashboardService.getAdminDashboard();
  res.status(200).json(data);
}
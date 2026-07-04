import * as dashRepo from '../repositories/dashboard.repository.js';

function todayRange() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { today, tomorrow };
}

export async function getPatientDashboard(patientId: string) {
  const { today } = todayRange();
  const [totalBookings, upcomingCount, pastCount, upcomingBookings] = await Promise.all([
    dashRepo.countPatientBookings(patientId),
    dashRepo.countUpcomingPatientBookings(patientId, today),
    dashRepo.countPastPatientBookings(patientId, today),
    dashRepo.findUpcomingPatientBookings(patientId, today),
  ]);
  return { totalBookings, upcomingCount, pastCount, upcomingBookings };
}

export async function getDoctorDashboard(doctorId: string) {
  const { today, tomorrow } = todayRange();
  const [todayBookings, totalPatientsSeen, pendingCount] = await Promise.all([
    dashRepo.findTodayDoctorBookings(doctorId, today, tomorrow),
    dashRepo.countDoctorBookings(doctorId),
    dashRepo.countPendingDoctorBookings(doctorId, today),
  ]);
  return { todayBookings, todayCount: todayBookings.length, totalPatientsSeen, pendingCount };
}

export async function getAdminDashboard() {
  const { today, tomorrow } = todayRange();
  const [totalDoctors, totalPatients, totalBookingsToday, recentUsers] = await Promise.all([
    dashRepo.countByRole('DOCTOR'),
    dashRepo.countByRole('PATIENT'),
    dashRepo.countBookingsToday(today, tomorrow),
    dashRepo.findRecentUsers(),
  ]);
  return { totalDoctors, totalPatients, totalBookingsToday, recentUsers };
}
import { prisma } from './user.repository.js';

// ---- Patient queries ----
export function countPatientBookings(patientId: string) {
  return prisma.booking.count({ where: { patientId } });
}

export function countUpcomingPatientBookings(patientId: string, from: Date) {
  return prisma.booking.count({
    where: { patientId, status: 'CONFIRMED', slot: { date: { gte: from } } },
  });
}

export function countPastPatientBookings(patientId: string, before: Date) {
  return prisma.booking.count({
    where: { patientId, slot: { date: { lt: before } } },
  });
}

export function findUpcomingPatientBookings(patientId: string, from: Date) {
  return prisma.booking.findMany({
    where: { patientId, status: 'CONFIRMED', slot: { date: { gte: from } } },
    include: {
      slot: true,
      doctor: { select: { firstName: true, lastName: true } },
    },
    orderBy: { slot: { date: 'asc' } },
    take: 5,
  });
}

// ---- Doctor queries ----
export function findTodayDoctorBookings(doctorId: string, today: Date, tomorrow: Date) {
  return prisma.booking.findMany({
    where: {
      doctorId,
      status: 'CONFIRMED',
      slot: { date: { gte: today, lt: tomorrow } },
    },
    include: {
      slot: true,
      patient: { select: { firstName: true, lastName: true } },
    },
    orderBy: { slot: { startTime: 'asc' } },
  });
}

export function countDoctorBookings(doctorId: string) {
  return prisma.booking.count({ where: { doctorId, status: 'CONFIRMED' } });
}

export function countPendingDoctorBookings(doctorId: string, from: Date) {
  return prisma.booking.count({
    where: { doctorId, status: 'CONFIRMED', slot: { date: { gt: from } } },
  });
}

// ---- Admin queries ----
export function countByRole(role: 'PATIENT' | 'DOCTOR' | 'ADMIN') {
  return prisma.user.count({ where: { role } });
}

export function countBookingsToday(today: Date, tomorrow: Date) {
  return prisma.booking.count({
    where: { slot: { date: { gte: today, lt: tomorrow } } },
  });
}

export function findRecentUsers() {
  return prisma.user.findMany({
    where: { role: { in: ['PATIENT', 'DOCTOR'] } },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, firstName: true, lastName: true, role: true, createdAt: true },
  });
}
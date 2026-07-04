// src/repositories/booking.repository.ts
import { prisma } from './user.repository.js';

export function createSlots(data: { doctorId: string; date: Date; startTime: string }[]) {
  return prisma.availabilitySlot.createMany({ data, skipDuplicates: true });
}

export function findAvailableSlots(doctorId: string, fromDate: Date) {
  return prisma.availabilitySlot.findMany({
    where: { doctorId, isBooked: false, date: { gte: fromDate } },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  });
}

export function findSlotById(slotId: string) {
  return prisma.availabilitySlot.findUnique({ where: { id: slotId } });
}

export function findPatientBookings(patientId: string) {
  return prisma.booking.findMany({
    where: { patientId },
    include: { slot: true, doctor: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export function findDoctorBookings(doctorId: string) {
  return prisma.booking.findMany({
    where: { doctorId },
    include: { slot: true, patient: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export function findBookingById(id: string) {
  return prisma.booking.findUnique({ where: { id } });
}

// The transaction that makes double-booking impossible.
// FOR UPDATE locks the row so concurrent transactions must queue
// behind each other — the unique constraint on Booking.slotId
// acts as a final safety net if anything slips through.
export async function bookSlotTransaction(slotId: string, patientId: string, doctorId: string) {
  return prisma.$transaction(async (tx) => {
    const [slot] = await tx.$queryRaw<{ id: string; isBooked: boolean }[]>`
      SELECT id, "isBooked" FROM "AvailabilitySlot"
      WHERE id = ${slotId}
      FOR UPDATE
    `;
    if (!slot || slot.isBooked) {
      throw new Error('SLOT_UNAVAILABLE');
    }
    await tx.availabilitySlot.update({
      where: { id: slotId },
      data: { isBooked: true },
    });
    return tx.booking.create({
      data: { slotId, patientId, doctorId, status: 'CONFIRMED' },
    });
  });
}

export async function cancelBookingTransaction(bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });
    await tx.availabilitySlot.update({
      where: { id: booking.slotId as string },
      data: { isBooked: false },
    });
    return booking;
  });
}
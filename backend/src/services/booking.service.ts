// src/services/booking.service.ts
import * as bookingRepo from '../repositories/booking.repository.js';
import * as notifService from './notification.service.js';
import {
  sendBookingConfirmationEmail,
  sendCancellationEmail,
} from '../utils/mailer.js';
import * as userRepo from '../repositories/user.repository.js';

export class SlotUnavailableError extends Error {}
export class NotYourBookingError extends Error {}

export async function generateAvailability(
  doctorId: string,
  date: string,
  startTimes: string[]
) {
  const slots = startTimes.map((startTime) => ({
    doctorId,
    date: new Date(date),
    startTime,
  }));
  return bookingRepo.createSlots(slots);
}

export function getAvailableSlots(doctorId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return bookingRepo.findAvailableSlots(doctorId, today);
}

export async function bookSlot(slotId: string, patientId: string) {
  const slot = await bookingRepo.findSlotById(slotId);
  if (!slot) throw new SlotUnavailableError('That slot no longer exists');

  let booking;
  try {
    booking = await bookingRepo.bookSlotTransaction(slotId, patientId, slot.doctorId);
  } catch {
    throw new SlotUnavailableError('That slot was just booked by someone else');
  }

  // Fetch both parties so we can notify them
  const [patient, doctor] = await Promise.all([
    userRepo.findUserById(patientId),
    userRepo.findUserById(slot.doctorId),
  ]);

  const dateStr = new Date(slot.date).toLocaleDateString();
  const timeStr = slot.startTime;

  // In-app notifications for both
  await Promise.all([
    notifService.createNotification(
      patientId,
      'Appointment Confirmed',
      `Your appointment with Dr. ${doctor!.lastName} on ${dateStr} at ${timeStr} has been confirmed.`
    ),
    notifService.createNotification(
      slot.doctorId,
      'New Appointment',
      `${patient!.firstName} ${patient!.lastName} booked a slot on ${dateStr} at ${timeStr}.`
    ),
  ]);

  // Emails — fire and forget (don't block the response if email fails)
  sendBookingConfirmationEmail(
    patient!.email, patient!.firstName,
    `${doctor!.firstName} ${doctor!.lastName}`, dateStr, timeStr, 'patient'
  ).catch(console.error);

  sendBookingConfirmationEmail(
    doctor!.email, doctor!.lastName,
    `${patient!.firstName} ${patient!.lastName}`, dateStr, timeStr, 'doctor'
  ).catch(console.error);

  return booking;
}

export async function cancelBooking(bookingId: string, requesterId: string, requesterRole: string) {
  const booking = await bookingRepo.findBookingById(bookingId);
  if (!booking) throw new NotYourBookingError('Booking not found');

  const isOwner = booking.patientId === requesterId || booking.doctorId === requesterId;
  if (!isOwner && requesterRole !== 'ADMIN') {
    throw new NotYourBookingError('You cannot cancel a booking that is not yours');
  }

  const result = await bookingRepo.cancelBookingTransaction(bookingId);

  const slot = await bookingRepo.findSlotById(booking.slotId);
  const [patient, doctor] = await Promise.all([
    userRepo.findUserById(booking.patientId),
    userRepo.findUserById(booking.doctorId),
  ]);

  const dateStr = new Date(slot!.date).toLocaleDateString();
  const timeStr = slot!.startTime;

  await Promise.all([
    notifService.createNotification(
      booking.patientId,
      'Appointment Cancelled',
      `Your appointment on ${dateStr} at ${timeStr} has been cancelled.`
    ),
    notifService.createNotification(
      booking.doctorId,
      'Appointment Cancelled',
      `The appointment with ${patient!.firstName} ${patient!.lastName} on ${dateStr} at ${timeStr} has been cancelled.`
    ),
  ]);

  sendCancellationEmail(patient!.email, patient!.firstName, dateStr, timeStr).catch(console.error);
  sendCancellationEmail(doctor!.email, doctor!.lastName, dateStr, timeStr).catch(console.error);

  return result;
}

export function getMyBookings(userId: string, role: string) {
  return role === 'DOCTOR'
    ? bookingRepo.findDoctorBookings(userId)
    : bookingRepo.findPatientBookings(userId);
}
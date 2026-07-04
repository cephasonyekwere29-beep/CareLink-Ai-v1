import type { Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth.js';
import * as bookingService from '../services/booking.service.js';

export async function setAvailability(req: AuthedRequest, res: Response) {
  const { date, startTimes } = req.body;
  await bookingService.generateAvailability(req.user!.userId, date, startTimes);
  res.status(201).json({ message: 'Availability created' });
}

export async function getAvailableSlots(req: AuthedRequest, res: Response) {
  const doctorId = req.query.doctorId;
  if (!doctorId || typeof doctorId !== 'string') {
    return res.status(400).json({ message: 'doctorId query param is required' });
  }
  const slots = await bookingService.getAvailableSlots(doctorId as string);
  res.status(200).json({ slots });
}

export async function bookSlot(req: AuthedRequest, res: Response) {
  try {
    const booking = await bookingService.bookSlot(req.body.slotId, req.user!.userId);
    res.status(201).json({ booking });
  } catch (err: unknown) {
    if (err instanceof bookingService.SlotUnavailableError) {
      return res.status(409).json({ message: err.message });
    }
    throw err;
  }
}

export async function cancelBooking(req: AuthedRequest, res: Response) {
  const id = req.params.id as string;
  if (!id) {
    return res.status(400).json({ message: 'Booking ID is required' });
  }
  try {
    const booking = await bookingService.cancelBooking(
      id, req.user!.userId, req.user!.role
    );
    res.status(200).json({ booking });
  } catch (err: unknown) {
    if (err instanceof bookingService.NotYourBookingError) {
      return res.status(403).json({ message: err.message });
    }
    throw err;
  }
}

export async function myBookings(req: AuthedRequest, res: Response) {
  const bookings = await bookingService.getMyBookings(req.user!.userId, req.user!.role);
  res.status(200).json({ bookings });
}
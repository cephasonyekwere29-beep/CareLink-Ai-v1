import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { createSlotsSchema, bookSlotSchema } from '../schemas/booking.schemas.js';
import * as bookingController from '../controllers/booking.controller.js';

export const bookingRouter = Router();

bookingRouter.post(
  '/availability', requireAuth, requireRole('DOCTOR'),
  validate(createSlotsSchema), bookingController.setAvailability
);
bookingRouter.get('/available', requireAuth, bookingController.getAvailableSlots);
bookingRouter.post(
  '/', requireAuth, requireRole('PATIENT'),
  validate(bookSlotSchema), bookingController.bookSlot
);
bookingRouter.get('/mine', requireAuth, bookingController.myBookings);
bookingRouter.delete('/:id', requireAuth, bookingController.cancelBooking);
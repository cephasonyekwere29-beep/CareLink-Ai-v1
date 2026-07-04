import { z } from 'zod';

export const createSlotsSchema = z.object({
  date: z.string().date('Use YYYY-MM-DD format'),
  startTimes: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM format'))
    .min(1, 'Provide at least one time slot'),
});

export const bookSlotSchema = z.object({
  slotId: z.string().uuid('Invalid slot id'),
  notes: z.string().max(500).optional(),
});
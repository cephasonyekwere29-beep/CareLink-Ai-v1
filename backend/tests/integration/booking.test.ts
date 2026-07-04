// tests/integration/booking.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app.js';
import { prisma } from '../../src/repositories/user.repository.js';
import { hashPassword } from '../../src/utils/password.js';

describe('POST /api/bookings — double booking prevention', () => {
  let slotId: string;
  let tokenA: string;
  let tokenB: string;

  beforeAll(async () => {
    // --- seed doctor ---
    const doctor = await prisma.user.create({
      data: {
        email: 'dr.race@example.com',
        passwordHash: await hashPassword('DocPass1!'),
        firstName: 'Race',
        lastName: 'Doctor',
        role: 'DOCTOR',
        isEmailVerified: true,
      },
    });

    // --- seed one slot ---
    const slot = await prisma.availabilitySlot.create({
      data: {
        doctorId: doctor.id,
        date: new Date('2030-06-01'),   // far future — never stale
        startTime: '10:00',
      },
    });
    slotId = slot.id;

   const patientPassword = await hashPassword('PatPass1!');

await prisma.user.createMany({
  data: [
    {
      email: 'patient-a@example.com',
      passwordHash: patientPassword,
      firstName: 'Alice',
      lastName: 'Race',
      role: 'PATIENT',
      isEmailVerified: true,
    },
    {
      email: 'patient-b@example.com',
      passwordHash: patientPassword,
      firstName: 'Bob',
      lastName: 'Race',
      role: 'PATIENT',
      isEmailVerified: true,
    },
  ],
});
    // --- log both patients in ---
    const [loginA, loginB] = await Promise.all([
      request(app)
        .post('/api/auth/login')
        .send({ email: 'patient-a@example.com', password: 'PatPass1!' }),
      request(app)
        .post('/api/auth/login')
        .send({ email: 'patient-b@example.com', password: 'PatPass1!' }),
    ]);

    expect(loginA.status).toBe(200);
    expect(loginB.status).toBe(200);

   expect(loginA.body.accessToken).toBeDefined();
    expect(loginB.body.accessToken).toBeDefined();

    tokenA = loginA.body.accessToken;
    tokenB = loginB.body.accessToken;
  });

  afterAll(async () => {
    // FK order: Booking → AvailabilitySlot → RefreshToken → User
    await prisma.booking.deleteMany({ where: { slotId } });
    await prisma.availabilitySlot.deleteMany({ where: { id: slotId } });
    await prisma.refreshToken.deleteMany({
      where: {
        user: {
          email: {
            in: [
              'dr.race@example.com',
              'patient-a@example.com',
              'patient-b@example.com',
            ],
          },
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            'dr.race@example.com',
            'patient-a@example.com',
            'patient-b@example.com',
          ],
        },
      },
    });
  });

  it('exactly one request wins (201) and the other is rejected (409)', async () => {
    const [resA, resB] = await Promise.all([
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ slotId }),
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ slotId }),
    ]);
    
 console.log("A STATUS:", resA.status);
  console.log("A BODY:", resA.body);

  console.log("B STATUS:", resB.status);
  console.log("B BODY:", resB.body);


    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('the slot is marked booked in the DB regardless of which patient won', async () => {
    const slot = await prisma.availabilitySlot.findUnique({ where: { id: slotId } });
    expect(slot?.isBooked).toBe(true);
  });

  it('exactly one Booking row exists for this slot', async () => {
    const bookings = await prisma.booking.findMany({ where: { slotId } });
    expect(bookings).toHaveLength(1);
    expect(bookings[0]!.status).toBe('CONFIRMED');
  });
});
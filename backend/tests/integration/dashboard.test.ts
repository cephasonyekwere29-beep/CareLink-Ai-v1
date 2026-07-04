import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app.js';
import { prisma } from '../../src/repositories/user.repository.js';
import { hashPassword } from '../../src/utils/password.js';

async function loginAs(email: string, password: string) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.accessToken as string;
}

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.availabilitySlot.deleteMany();
  await prisma.user.deleteMany();
});

describe('GET /api/dashboard/patient', () => {
  it('returns dashboard data for a patient', async () => {
    await prisma.user.create({
      data: {
        email: 'patient@test.com',
        passwordHash: await hashPassword('Test1234!'),
        firstName: 'Pat',
        lastName: 'One',
        role: 'PATIENT',
        isEmailVerified: true,
      },
    });
    const token = await loginAs('patient@test.com', 'Test1234!');
    const res = await request(app)
      .get('/api/dashboard/patient')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalBookings');
    expect(res.body).toHaveProperty('upcomingBookings');
  });

  it('blocks a doctor from the patient dashboard with 403', async () => {
    await prisma.user.create({
      data: {
        email: 'doctor@test.com',
        passwordHash: await hashPassword('Test1234!'),
        firstName: 'Doc',
        lastName: 'One',
        role: 'DOCTOR',
        isEmailVerified: true,
      },
    });
    const token = await loginAs('doctor@test.com', 'Test1234!');
    const res = await request(app)
      .get('/api/dashboard/patient')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});
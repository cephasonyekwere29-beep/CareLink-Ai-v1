// tests/integration/register.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app.js';
import { prisma } from '../../src/lib/prisma.js';

beforeEach(async () => {
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.refreshToken.deleteMany();
});

describe('POST /api/auth/register', () => {
  it('creates a user and returns 201', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'ada@example.com',
      password: 'Sup3rSecret!',
      firstName: 'Ada',
      lastName: 'Obi',
      role: 'PATIENT',
    });
    expect(res.status).toBe(201);
  });

  it('rejects a duplicate email with 409', async () => {
    const payload = {
      email: 'ada@example.com', password: 'Sup3rSecret!',
      firstName: 'Ada', lastName: 'Obi', role: 'PATIENT',
    };
    await request(app).post('/api/auth/register').send(payload);
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(409);
  });

  it('rejects a weak password with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'weak@example.com', password: '123',
      firstName: 'A', lastName: 'B', role: 'PATIENT',
    });
    expect(res.status).toBe(400);
  });
});
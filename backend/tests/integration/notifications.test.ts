// tests/integration/notifications.test.ts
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
  await prisma.notification.deleteMany();
  await prisma.user.deleteMany();
});

describe('GET /api/notifications', () => {
  it('returns notifications and unread count for the logged-in user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'notif@test.com', passwordHash: await hashPassword('Test1234!'),
        firstName: 'N', lastName: 'Test', role: 'PATIENT', isEmailVerified: true,
      },
    });
    await prisma.notification.create({
      data: { userId: user.id, title: 'Test', message: 'Hello' },
    });
    const token = await loginAs('notif@test.com', 'Test1234!');
    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.unreadCount).toBe(1);
    expect(res.body.notifications).toHaveLength(1);
  });

  it('unread count drops to 0 after mark-all-read', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'notif2@test.com', passwordHash: await hashPassword('Test1234!'),
        firstName: 'N', lastName: 'Test2', role: 'PATIENT', isEmailVerified: true,
      },
    });
    await prisma.notification.createMany({
      data: [
        { userId: user.id, title: 'A', message: 'One' },
        { userId: user.id, title: 'B', message: 'Two' },
      ],
    });
    const token = await loginAs('notif2@test.com', 'Test1234!');
    await request(app).put('/api/notifications/read-all').set('Authorization', `Bearer ${token}`);
    const res = await request(app)
      .get('/api/notifications').set('Authorization', `Bearer ${token}`);
    expect(res.body.unreadCount).toBe(0);
  });
});
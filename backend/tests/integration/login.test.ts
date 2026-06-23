// tests/integration/login.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app.js';
import { clearDatabase, createVerifiedUser } from '../helpers/db.js';

beforeEach(async () => {
  await clearDatabase();
  await createVerifiedUser();
});

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials and sets a cookie', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'verified@example.com', password: 'Sup3rSecret!' });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.headers['set-cookie'][0]).toContain('refreshToken=');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'verified@example.com', password: 'WrongOne!' });
    expect(res.status).toBe(401);
  });

  it('rejects an unknown email with the SAME 401 message', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: 'whatever1' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});
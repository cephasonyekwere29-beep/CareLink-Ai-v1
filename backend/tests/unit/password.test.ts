// tests/unit/password.test.ts
import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '../../src/utils/password.js';

describe('password hashing', () => {
  it('produces a hash different from the plain password', async () => {
    const hash = await hashPassword('Sup3rSecret!');
    expect(hash).not.toBe('Sup3rSecret!');
  });

  it('produces a different hash each time (random salt)', async () => {
    const hashA = await hashPassword('Sup3rSecret!');
    const hashB = await hashPassword('Sup3rSecret!');
    expect(hashA).not.toBe(hashB);
  });

  it('verifies a correct password as true', async () => {
    const hash = await hashPassword('Sup3rSecret!');
    expect(await verifyPassword('Sup3rSecret!', hash)).toBe(true);
  });

  it('verifies a wrong password as false', async () => {
    const hash = await hashPassword('Sup3rSecret!');
    expect(await verifyPassword('WrongPassword', hash)).toBe(false);
  });
});
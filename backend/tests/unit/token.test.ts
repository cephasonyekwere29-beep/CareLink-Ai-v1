// tests/unit/tokens.test.ts
import { describe, it, expect } from 'vitest';
import {
  signAccessToken, verifyAccessToken, generateRandomToken, hashToken,
} from '../../src/utils/tokens.js';

describe('access tokens', () => {
  it('round-trips the payload', () => {
    const token = signAccessToken({ userId: 'abc-123', role: 'PATIENT' });
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe('abc-123');
    expect(decoded.role).toBe('PATIENT');
  });

  it('throws on a tampered token', () => {
    const token = signAccessToken({ userId: 'abc-123', role: 'PATIENT' });
    const tampered = token.slice(0, -2) + 'xx';
    expect(() => verifyAccessToken(tampered)).toThrow();
  });
});

describe('random tokens', () => {
  it('generates a different token every time', () => {
    expect(generateRandomToken()).not.toBe(generateRandomToken());
  });

  it('hashes the same input identically every time', () => {
    const token = generateRandomToken();
    expect(hashToken(token)).toBe(hashToken(token));
  });
});
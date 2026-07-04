import { describe, it, expect, vi } from 'vitest';
import { requireRole } from '../../src/middleware/requireRole.js';

function mockRes() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
}

describe('requireRole', () => {
  it('calls next() when the role matches', () => {
    const req = { user: { userId: '1', role: 'DOCTOR' } } as any;
    const next = vi.fn();
    requireRole('DOCTOR')(req, mockRes(), next);
    expect(next).toHaveBeenCalled();
  });

  it('returns 403 when the role does not match', () => {
    const req = { user: { userId: '1', role: 'PATIENT' } } as any;
    const res = mockRes();
    requireRole('DOCTOR', 'ADMIN')(req, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('returns 401 when there is no user at all', () => {
    const req = {} as any;
    const res = mockRes();
    requireRole('DOCTOR')(req, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
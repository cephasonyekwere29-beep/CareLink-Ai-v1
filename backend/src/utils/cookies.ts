// src/utils/cookies.ts
import type { Response } from 'express';
import { env } from '../config/env.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

export function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,                                    // JS cannot read this -- blocks XSS theft
    secure: env.NODE_ENV === 'production',             // HTTPS only in production
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax', // cross-site needs 'none'+secure
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
}

export { REFRESH_COOKIE_NAME };
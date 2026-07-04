// src/controllers/auth.controller.ts (part 1 -- grows through the next steps)
import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
// src/controllers/auth.controller.ts (add this)
import { setRefreshCookie } from '../utils/cookies.js';
import { REFRESH_COOKIE_NAME, clearRefreshCookie } from '../utils/cookies.js';

// src/controllers/auth.controller.ts (add this)
import * as userRepo from '../repositories/user.repository.js';
import type { AuthedRequest } from '../middleware/requireAuth.js';

export async function me(req: AuthedRequest, res: Response) {
  const user = await userRepo.findUserById(req.user!.userId);
  if (!user) return res.status(401).json({ message: 'User no longer exists' });
  // Note: passwordHash is deliberately left out of this response shape.
  res.status(200).json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
  });
}

export async function forgotPassword(req: Request, res: Response) {
  await authService.requestPasswordReset(req.body.email);
  res.status(200).json({ message: 'If that email exists, a reset link has been sent.' });
}

export async function resetPassword(req: Request, res: Response) {
  try {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.status(200).json({ message: 'Password updated. Please log in again.' });
  } catch (err) {
    if (err instanceof authService.InvalidOrExpiredTokenError) {
      return res.status(400).json({ message: err.message });
    }
    throw err;
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!raw) {
      return res.status(401).json({
        message: 'No refresh token provided',
      });
    }
    const { accessToken, rawRefreshToken } = await authService.refreshTokens(raw);
    setRefreshCookie(res, rawRefreshToken);
    res.status(200).json({ accessToken });
  } catch (err) {
    if (err instanceof authService.InvalidRefreshTokenError) {
      return res.status(401).json({ message: err.message });
    }
    throw err;
  }
}

export async function logout(req: Request, res: Response) {
  const raw = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logoutUser(raw);
  clearRefreshCookie(res);
  res.status(204).send();
}

export async function login(req: Request, res: Response) {
  try {
    
    const { accessToken, rawRefreshToken, user } = await authService.loginUser(req.body);
    setRefreshCookie(res, rawRefreshToken);
    res.status(200).json({ accessToken, user });
  } catch (err) {
    if (err instanceof authService.InvalidCredentialsError) {
      return res.status(401).json({ message: err.message });
    }
    if (err instanceof authService.EmailNotVerifiedError) {
      return res.status(403).json({ message: err.message });
    }
    throw err;
  }
}

export async function register(req: Request, res: Response) {
  try {
    await authService.registerUser(req.body);
    res.status(201).json({ message: 'Account created. Check your email to verify it.' });
  } catch (err) {
    if (err instanceof authService.EmailAlreadyInUseError) {
      return res.status(409).json({ message: err.message });
    }
    throw err; // caught by the central error handler (Step 13)
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const token = String(req.query.token ?? '');
  try {
    await authService.verifyEmail(token);
    res.status(200).json({ message: 'Email verified. You can now log in.' });
  } catch (err) {
    if (err instanceof authService.InvalidOrExpiredTokenError) {
      return res.status(400).json({ message: err.message });
    }
    throw err;
  }
}
// src/services/auth.service.ts (part 1 of several -- we keep adding to this file)
import { hashPassword } from '../utils/password.js';
import { generateRandomToken, hashToken  } from '../utils/tokens.js';
import { sendVerificationEmail } from '../utils/mailer.js';
import * as userRepo from '../repositories/user.repository.js';
import * as tokenRepo from '../repositories/token.repository.js';
import { env } from '../config/env.js';
import type { RegisterInput, LoginInput } from '../schemas/auth.schemas.js';
import { verifyPassword } from '../utils/password.js';
import { signAccessToken } from '../utils/tokens.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';

export class InvalidCredentialsError extends Error {}
export class EmailNotVerifiedError extends Error {}
export class EmailAlreadyInUseError extends Error {}
export class InvalidRefreshTokenError extends Error {}

export async function requestPasswordReset(email: string) {
  const user = await userRepo.findUserByEmail(email);
  if (!user) return; // silently do nothing -- caller always says 'check your email'

  const rawToken = generateRandomToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await tokenRepo.createPasswordResetToken(user.id, hashToken(rawToken), expiresAt);

  const link = `${env.CLIENT_ORIGIN}/reset-password?token=${rawToken}`;
  await sendPasswordResetEmail(user.email, link);
}

export async function resetPassword(rawToken: string, newPassword: string) {
  const record = await tokenRepo.findPasswordResetToken(hashToken(rawToken));
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new InvalidOrExpiredTokenError('Invalid or expired reset link');
  }

  const passwordHash = await hashPassword(newPassword);
  await userRepo.updatePasswordHash(record.userId, passwordHash);
  await tokenRepo.markPasswordResetTokenUsed(record.id);
  // Security-critical: log this user out everywhere, in case the OLD
  // password was compromised and is the reason they're resetting it.
  await tokenRepo.revokeAllUserRefreshTokens(record.userId);
}

export async function refreshTokens(rawRefreshToken: string) {
  const record = await tokenRepo.findRefreshToken(hashToken(rawRefreshToken));
  if (!record || record.revokedAt || record.expiresAt < new Date()) {
    throw new InvalidRefreshTokenError('Invalid or expired session, please log in again');
  }

  await tokenRepo.revokeRefreshToken(record.id); // rotation: old one dies now

  const user = await userRepo.findUserById(record.userId);
  if (!user) throw new InvalidRefreshTokenError('User no longer exists');

  const newAccessToken = signAccessToken({ userId: user.id, role: user.role });
  const newRawRefreshToken = generateRandomToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await tokenRepo.createRefreshToken(user.id, hashToken(newRawRefreshToken), expiresAt);

  return { accessToken: newAccessToken, rawRefreshToken: newRawRefreshToken };
}

export async function logoutUser(rawRefreshToken: string | undefined) {
  if (!rawRefreshToken) return;
  const record = await tokenRepo.findRefreshToken(hashToken(rawRefreshToken));
  if (record) await tokenRepo.revokeRefreshToken(record.id);
}

export async function loginUser(input: LoginInput) {
  const user = await userRepo.findUserByEmail(input.email);
   console.log('USER FOUND:', user?.email);
  console.log('STORED HASH:', user?.passwordHash);
  if (!user) throw new InvalidCredentialsError('Invalid email or password');

  const passwordOk = await verifyPassword(input.password, user.passwordHash);
   console.log('PASSWORD INPUT:', input.password);
  console.log('PASSWORD OK:', passwordOk);
  if (!passwordOk) throw new InvalidCredentialsError('Invalid email or password');

  if (!user.isEmailVerified) {
    throw new EmailNotVerifiedError('Please verify your email before logging in');
  }

  const accessToken = signAccessToken({ userId: user.id, role: user.role });

  const rawRefreshToken = generateRandomToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  
  console.log('USER ID:', user.id);


  const checkUser = await userRepo.findUserByEmail(user.email);

console.log('CHECK USER:', checkUser);
  // 7 days
   console.log('USER ID 2:', user.id,"email:",user.email);
  await tokenRepo.createRefreshToken(user.id, hashToken(rawRefreshToken), expiresAt);

  return {
    accessToken,
    rawRefreshToken,
    user: {
      id: user.id, email: user.email, firstName: user.firstName,
      lastName: user.lastName, role: user.role,
    },
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await userRepo.findUserByEmail(input.email);
  if (existing) {
    throw new EmailAlreadyInUseError('That email is already registered');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await userRepo.createUser({
    email: input.email,
    passwordHash,
    firstName: input.firstName,
    lastName: input.lastName,
    role: input.role,
  });

  const rawToken = generateRandomToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  await tokenRepo.createVerificationToken(user.id, hashToken(rawToken), expiresAt);

  const link = `${env.CLIENT_ORIGIN}/verify-email?token=${rawToken}`;
  await sendVerificationEmail(user.email, link);

  return user;
}

export class InvalidOrExpiredTokenError extends Error {}

export async function verifyEmail(token: string) {
  const record = await tokenRepo.findVerificationToken(hashToken(token));
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new InvalidOrExpiredTokenError('Invalid or expired verification link');
  }

  await userRepo.markEmailVerified(record.userId);
  await tokenRepo.markVerificationTokenUsed(record.id);
}
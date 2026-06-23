// src/repositories/token.repository.ts
import { prisma } from './user.repository.js';

// --- Email verification tokens ---
export function createVerificationToken(userId: string, tokenHash: string, expiresAt: Date) {
  return prisma.verificationToken.create({ data: { userId, tokenHash, expiresAt } });
}

export function findVerificationToken(tokenHash: string) {
  return prisma.verificationToken.findUnique({ where: { tokenHash } });
}

export function markVerificationTokenUsed(id: string) {
  return prisma.verificationToken.update({ where: { id }, data: { usedAt: new Date() } });
}

// --- Password reset tokens ---
export function createPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date) {
  return prisma.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } });
}

export function findPasswordResetToken(tokenHash: string) {
  return prisma.passwordResetToken.findUnique({ where: { tokenHash } });
}

export function markPasswordResetTokenUsed(id: string) {
  return prisma.passwordResetToken.update({ where: { id }, data: { usedAt: new Date() } });
}

// --- Refresh tokens ---
export function createRefreshToken(userId: string, tokenHash: string, expiresAt: Date) {
  return prisma.refreshToken.create({ data: { userId, tokenHash, expiresAt } });
}

export function findRefreshToken(tokenHash: string) {
  return prisma.refreshToken.findUnique({ where: { tokenHash } });
}

export function revokeRefreshToken(id: string) {
  return prisma.refreshToken.update({ where: { id }, data: { revokedAt: new Date() } });
}

export function revokeAllUserRefreshTokens(userId: string) {
  return prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
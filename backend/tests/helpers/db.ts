// tests/helpers/db.ts
import { prisma } from '../../src/lib/prisma.js';
import { hashPassword } from '../../src/utils/password.js';

export async function clearDatabase() {
  await prisma.refreshToken.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();
}

export async function createVerifiedUser() {
  console.log('CREATING USER IN DB:', process.env.DATABASE_URL);
  const passwordHash = await hashPassword('Sup3rSecret!');
  try {
    const user = await prisma.user.create({
      data: {
        email: 'verified@example.com',
        passwordHash,
        firstName: 'Vee',
        lastName: 'User',
        role: 'PATIENT',
        isEmailVerified: true,
      },
    });
    console.log('USER CREATED:', user.email);
    return user;
  } catch (err) {
    console.error('CREATE USER ERROR:', err);
    throw err;
  }
}
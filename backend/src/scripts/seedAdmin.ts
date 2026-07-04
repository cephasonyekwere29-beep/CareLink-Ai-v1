import 'dotenv/config';
import { prisma }from '../repositories/user.repository.js';
import { hashPassword } from '../utils/password.js';

async function main() {
    const email = process.env.ADMIN_SEED_EMAIL;
    const password = process.env.ADMIN_SEED_PASSWORD;

    if (!email || !password) {
        throw new Error('Set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in .env first');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        console.log('ADMIN already exists, skipping.');
        return;
    }

    await prisma.user.create({
        data: {
            email,
            passwordHash: await hashPassword(password),
            firstName: 'Admin',
            lastName: 'User',
            role: 'ADMIN',
            isEmailVerified: true,
        },
    });
    console.log(`Admin account created: ${email}`);
}

main().finally(() => prisma.$disconnect());
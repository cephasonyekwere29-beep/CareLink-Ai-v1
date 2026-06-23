// src/utils/mailer.ts
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
});

export async function sendVerificationEmail(to: string, link: string) {
  if (env.NODE_ENV !== 'production' && (!env.EMAIL_USER || !env.EMAIL_PASS || env.EMAIL_USER.includes('yourgmail') || env.EMAIL_PASS.includes('your_gmail'))) {
    // Dev fallback: no email credentials yet? Just log the link.
    console.log(`\n[DEV] Verification link for ${to}:\n${link}\n`);
    return;
  }
  await transporter.sendMail({
    from: env.EMAIL_USER,
    to,
    subject: 'Verify your CareLink AI account',
    html: `<p>Click to verify your account:</p><p><a href="${link}">${link}</a></p>`,
  });
}

export async function sendPasswordResetEmail(to: string, link: string) {
  if (env.NODE_ENV !== 'production' && (!env.EMAIL_USER || !env.EMAIL_PASS)) {
    console.log(`\n[DEV] Password reset link for ${to}:\n${link}\n`);
    return;
  }
  await transporter.sendMail({
    from: env.EMAIL_USER,
    to,
    subject: 'Reset your CareLink AI password',
    html: `<p>Click to reset your password (valid 1 hour):</p><p><a href="${link}">${link}</a></p>`,
  });
}
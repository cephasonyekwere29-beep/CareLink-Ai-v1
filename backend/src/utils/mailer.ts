// src/utils/mailer.ts
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
});

const hasCredentials = env.EMAIL_USER && env.EMAIL_PASS;

export async function sendVerificationEmail(to: string, link: string) {
  if (env.NODE_ENV === 'test' || !hasCredentials) {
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
  if (env.NODE_ENV === 'test' || !hasCredentials) {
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

// src/utils/mailer.ts (add these three functions to the existing file)

export async function sendBookingConfirmationEmail(
  to: string,
  name: string,
  otherPartyName: string,
  date: string,
  time: string,
  role: 'patient' | 'doctor'
) {
  const subject = 'Your CareLink AI appointment is confirmed';
  const html = role === 'patient'
    ? `<p>Hi ${name},</p>
       <p>Your appointment with <b>Dr. ${otherPartyName}</b> on
       <b>${date} at ${time}</b> has been confirmed.</p>
       <p>Log in to CareLink AI to view or manage your appointment.</p>`
    : `<p>Hi Dr. ${name},</p>
       <p>A new appointment has been booked by <b>${otherPartyName}</b> for
       <b>${date} at ${time}</b>.</p>
       <p>Log in to CareLink AI to view your updated schedule.</p>`;

  if (!transporter || (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
    console.log(`\n[DEV] Booking confirmation email to ${to}:\n${html}\n`);
    return;
  }
  await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
}

export async function sendCancellationEmail(
  to: string,
  name: string,
  date: string,
  time: string
) {
  const subject = 'Your CareLink AI appointment has been cancelled';
  const html = `<p>Hi ${name},</p>
    <p>Your appointment on <b>${date} at ${time}</b> has been cancelled.</p>
    <p>Log in to CareLink AI to book a new slot if needed.</p>`;

  if (!transporter || (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
    console.log(`\n[DEV] Cancellation email to ${to}:\n${html}\n`);
    return;
  }
  await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
}
// src/api/auth.api.ts
import { api } from './client.js';
import type { User } from '../types/auth.types.js';

export function registerRequest(data: {
  email: string; password: string; firstName: string; lastName: string; role: string;
}) {
  return api.post('/auth/register', data);
}

export function verifyEmailRequest(token: string) {
  return api.get(`/auth/verify-email?token=${token}`);
}

export function loginRequest(email: string, password: string) {
  return api.post<{ accessToken: string; user: User }>('/auth/login', { email, password });
}

export function refreshRequest() {
  return api.post<{ accessToken: string }>('/auth/refresh');
}

export function logoutRequest() {
  return api.post('/auth/logout');
}

export function meRequest() {
  return api.get<{ user: User }>('/auth/me');
}

export function forgotPasswordRequest(email: string) {
  return api.post('/auth/forgot-password', { email });
}

export function resetPasswordRequest(token: string, newPassword: string) {
  return api.post('/auth/reset-password', { token, newPassword });
}
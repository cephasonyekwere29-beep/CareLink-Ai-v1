// src/config/env.ts
// Loads environment variables and VALIDATES them with Zod.
// If anything required is missing or wrong, the server refuses to start
// with a clear error — instead of crashing mysteriously an hour later.

import 'dotenv/config';          // reads the .env file into process.env
import { z } from 'zod';

// The "shape" our configuration must have:
const envSchema = z.object({
  PORT: z.coerce.number().default(5000),       // coerce: ".env" values are strings → number
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASS: z.string().optional(),
});

// parse() throws a readable error if validation fails:
export const env = envSchema.parse(process.env); 
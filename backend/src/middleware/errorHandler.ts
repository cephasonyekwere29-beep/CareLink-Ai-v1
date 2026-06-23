// src/middleware/errorHandler.ts
import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  console.error(err);

  res.status(500).json({
    message: 'Something went wrong',
    ...(env.NODE_ENV !== 'production' && err instanceof Error ? { detail: err.message } : {}),
  });
}
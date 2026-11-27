import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

// Errors we throw on purpose, with a safe message for users.
export class AppError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Invalid request', details: err.issues.map(i => `${i.path.join('.')}: ${i.message}`) });
    return;
  }
  if (err instanceof AppError) { res.status(err.status).json({ error: err.message }); return; }
  console.error(err); // full detail stays in server logs only
  res.status(500).json({ error: 'Something went wrong on our side.' });
};

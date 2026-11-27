import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { analyzeReportImage, getRequester } from '../services/aiImageAnalysis';

const paramsSchema = z.object({ id: z.string().uuid() });

export const analyzeReport: RequestHandler = async (req, res, next) => {
  try {
    const { id } = paramsSchema.parse(req.params);
    const authorization = req.header('authorization') ?? '';
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) throw new AppError(401, 'Sign in is required.');
    const user = await getRequester(match[1]);
    const analysis = await analyzeReportImage(id, user.id);
    res.json({ analysis, note: 'AI output is only a moderation aid. A human must verify the report.' });
  } catch (error) { next(error); }
};

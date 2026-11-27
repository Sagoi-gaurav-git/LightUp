import type { RequestHandler } from 'express';
import { z } from 'zod';
import { searchPlaces } from '../services/geocodeClient';

const schema = z.object({ q: z.string().trim().min(3).max(100) });

export const geocode: RequestHandler = async (req, res, next) => {
  try { const { q } = schema.parse(req.query); res.json({ places: await searchPlaces(q) }); }
  catch (e) { next(e); }
};

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { calculateRoutes } from '../controllers/routeController';
import { geocode } from '../controllers/geocodeController';
import { analyzeReport } from '../controllers/reportController';

// Route calculation uses the (limited) free ORS quota, so it gets a stricter limit.
const routeLimiter = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false });

export const api = Router();
api.get('/health', (_req, res) => res.json({ status: 'ok', mode: env.demoMode ? 'demo' : 'live', supabaseConfigured: Boolean(env.supabaseUrl && env.supabaseSecretKey), aiConfigured: Boolean(env.geminiApiKey) }));
api.get('/geocode', geocode);
api.post('/routes/calculate', routeLimiter, calculateRoutes);
api.post('/reports/:id/analyze', rateLimit({ windowMs: 60_000, limit: 5, standardHeaders: true, legacyHeaders: false }), analyzeReport);

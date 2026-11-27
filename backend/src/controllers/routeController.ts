import type { RequestHandler } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { fetchWalkingRoutes } from '../services/orsClient';
import { mockRoutes, haversine } from '../services/mockRoutes';
import { AppError } from '../middleware/errorHandler';
import { getLighting } from '../services/lightingService';
import { scoreRoute, compareRoutes } from '../services/scoring/engine';
import { SCORING } from '../config/scoring';
import { getApprovedCommunityHazards } from '../services/communityReports';
import type { RoutesResponse } from '../types';

const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });
const schema = z.object({ start: point, end: point });
const MAX_DISTANCE_M = 50_000; // keeps requests sensible for walking and for free quotas

export const calculateRoutes: RequestHandler = async (req, res, next) => {
  try {
    const { start, end } = schema.parse(req.body);
    const straight = haversine(start, end);
    if (straight < 20) throw new AppError(422, 'Start and destination are too close together.');
    if (straight > MAX_DISTANCE_M) throw new AppError(422, 'Destination is too far for a walking route (max about 50 km).');

    const demo = env.demoMode;
    const raw = demo ? mockRoutes(start, end) : await fetchWalkingRoutes(start, end);
    const lighting = await getLighting(raw, demo);
    const community = await getApprovedCommunityHazards(raw);
    const routes = raw.map(r => ({ ...r, assessment: scoreRoute(r.geometry.coordinates, lighting.lookup, community.hazards, SCORING, lighting.infrastructureLookup) }));
    const recommendation = compareRoutes(routes.map(r => ({ id: r.id, durationSeconds: r.durationSeconds, score: r.assessment.score })), SCORING);
    const body: RoutesResponse = {
      routes, recommendation, lightingSource: lighting.source, provider: demo ? 'demo' : 'openrouteservice', isSynthetic: demo,
      alternativesAvailable: routes.length > 1,
      notice: demo ? 'Demo mode: routes AND lighting are synthetic and do not describe real streets.'
        : !community.available ? 'Community verification data is not connected; no community reports were included.'
        : lighting.source === 'unavailable' ? 'Lighting data could not be loaded, so lighting is shown as unknown (not dark).'
        : routes.length < 2 ? 'Only one walking route was found for this trip.' : undefined,
    };
    res.json(body);
  } catch (e) { next(e); }
};

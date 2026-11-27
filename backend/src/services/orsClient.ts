import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import type { LatLng, RouteResult } from '../types';

// The ONLY file that talks to OpenRouteService.
// ORS coordinates are [longitude, latitude] -- the reverse of how people say them.
async function callOrs(start: LatLng, end: LatLng, withAlternatives: boolean) {
  const body: Record<string, unknown> = { coordinates: [[start.lng, start.lat], [end.lng, end.lat]] };
  if (withAlternatives) body.alternative_routes = { target_count: 3, share_factor: 0.6, weight_factor: 1.6 };
  return fetch(`${env.orsBaseUrl}/v2/directions/foot-walking/geojson`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: env.orsApiKey, Accept: 'application/geo+json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
}

export async function fetchWalkingRoutes(start: LatLng, end: LatLng): Promise<RouteResult[]> {
  let res: Response;
  try {
    res = await callOrs(start, end, true);
    // Alternatives are refused for some trips (e.g. too long). Retry for a single route.
    if (res.status === 400) res = await callOrs(start, end, false);
 } catch (error) {
    console.error('ORS NETWORK ERROR:', error);
    throw new AppError(503, 'Routing service is unreachable right now. Please try again.');
}
  if (res.status === 401 || res.status === 403) { console.error('ORS rejected the API key'); throw new AppError(502, 'Routing service is not configured correctly.'); }
  if (res.status === 429) throw new AppError(503, 'Routing limit reached for now. Please try again later.');
  if (res.status === 400 || res.status === 404) throw new AppError(422, 'No walking route found. Points may be too far apart or not near a walkable path.');
  if (!res.ok) { console.error('ORS error', res.status); throw new AppError(502, 'Routing service error.'); }

  const data: any = await res.json();
  return (data.features ?? []).map((f: any, i: number): RouteResult => ({
    id: `r${i + 1}`,
    distanceMeters: Math.round(f.properties.summary.distance),
    durationSeconds: Math.round(f.properties.summary.duration),
    geometry: { type: 'LineString', coordinates: f.geometry.coordinates.map((c: number[]) => [c[0], c[1]]) },
  }));
}

import { APP_CONFIG } from '../config/app';
import type { Place } from '../types/geo';
import type { RoutesResponse } from '../types/route';

// The only place the frontend calls the routing endpoint.
export async function calculateRoutes(start: Place, end: Place): Promise<RoutesResponse> {
  let res: Response;
  try {
    res = await fetch(`${APP_CONFIG.apiBaseUrl}/routes/calculate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ start: { lat: start.lat, lng: start.lng }, end: { lat: end.lat, lng: end.lng } }),
    });
  } catch { throw new Error('Cannot reach the LIGHTUP server. Is the backend running?'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Could not calculate routes.');
  return data as RoutesResponse;
}

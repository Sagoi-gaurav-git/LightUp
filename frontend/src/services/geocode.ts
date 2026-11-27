import { APP_CONFIG } from '../config/app';
import type { Place } from '../types/geo';

// Place search goes through OUR backend (which asks Photon/Nominatim),
// so browser extensions or network rules can't block it.
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  if (query.trim().length < 3) return [];
  let res: Response;
  try { res = await fetch(`${APP_CONFIG.apiBaseUrl}/geocode?q=${encodeURIComponent(query.trim())}`, { signal }); }
  catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error('Cannot reach the LIGHTUP server. Start the backend (npm run dev in /backend).');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Place search is unavailable right now.');
  return data.places as Place[];
}

import { AppError } from '../middleware/errorHandler';

export interface GeoPlace { label: string; lat: number; lng: number }

// Public OSM geocoders. Both are free and need no key; please keep traffic light.
const UA = 'LIGHTUP-student-prototype/0.1 (buildathon project)';
const cache = new Map<string, { t: number; v: GeoPlace[] }>();
const TTL_MS = 10 * 60_000;

async function viaPhoton(q: string): Promise<GeoPlace[]> {
  const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5`,
    { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`photon ${r.status}`);
  const d: any = await r.json();
  return (d.features ?? []).map((f: any) => {
    const p = f.properties ?? {};
    return { label: [p.name, p.street, p.city ?? p.state, p.country].filter(Boolean).join(', '),
      lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] };
  });
}

async function viaNominatim(q: string): Promise<GeoPlace[]> {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&limit=5`,
    { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`nominatim ${r.status}`);
  const d: any[] = await r.json();
  return d.map(x => ({ label: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }));
}

export async function searchPlaces(q: string): Promise<GeoPlace[]> {
  const key = q.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < TTL_MS) return hit.v;
  let result: GeoPlace[];
  try { result = await viaPhoton(q); }
  catch (e1) {
    console.warn('Photon failed, trying Nominatim:', (e1 as Error).message);
    try { result = await viaNominatim(q); }
    catch (e2) { console.error('Nominatim failed:', (e2 as Error).message); throw new AppError(503, 'Place search is unavailable right now. You can tap the map to set points instead.'); }
  }
  cache.set(key, { t: Date.now(), v: result });
  return result;
}

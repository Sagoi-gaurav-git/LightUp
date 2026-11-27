import type { LatLng, RouteResult } from '../types';

const WALK_SPEED_MPS = 1.34; // ~4.8 km/h

export function haversine(a: LatLng, b: LatLng): number {
  const R = 6371000, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// SYNTHETIC: a straight-ish line, plus a curved detour. Not real streets.
function line(a: LatLng, b: LatLng, bend: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, off = Math.sin(Math.PI * t) * bend;
    pts.push([a.lng + (b.lng - a.lng) * t - (b.lat - a.lat) * off, a.lat + (b.lat - a.lat) * t + (b.lng - a.lng) * off]);
  }
  return pts;
}

export function mockRoutes(start: LatLng, end: LatLng): RouteResult[] {
  return [0.0, 0.18].map((bend, i) => {
    const coordinates = line(start, end, bend);
    let d = 0;
    for (let k = 1; k < coordinates.length; k++)
      d += haversine({ lng: coordinates[k - 1][0], lat: coordinates[k - 1][1] }, { lng: coordinates[k][0], lat: coordinates[k][1] });
    return { id: `demo-${i + 1}`, distanceMeters: Math.round(d), durationSeconds: Math.round(d / WALK_SPEED_MPS),
      geometry: { type: 'LineString' as const, coordinates } };
  });
}

import { pointToSegmentM } from './geo';
import { SCORING } from '../config/scoring';
import type { Infrastructure, Lighting, RouteResult } from '../types';
import type { LightingLookup } from './scoring/engine';

export interface LightingData {
  lookup: LightingLookup;
  infrastructureLookup: (lng: number, lat: number) => Infrastructure;
  source: 'osm' | 'demo' | 'unavailable';
}

type OSMLine = { a: [number, number]; b: [number, number]; status: Lighting | Infrastructure };

// DEMO values are deterministic but synthetic; they are never represented as real street observations.
function cellHash(x: number, y: number): number {
  let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const demoLighting: LightingLookup = (lng, lat) => {
  const r = cellHash(Math.round(lng * 2000), Math.round(lat * 2000));
  return r < 0.4 ? 'lit' : r < 0.55 ? 'limited' : r < 0.7 ? 'unlit' : 'unknown';
};
const demoInfrastructure = (lng: number, lat: number): Infrastructure => {
  const r = cellHash(Math.round(lng * 1700) + 31, Math.round(lat * 1700) - 17);
  return r < 0.55 ? 'present' : r < 0.72 ? 'limited' : 'unknown';
};

function fromOsmLighting(lit?: string): Lighting {
  if (!lit) return 'unknown';
  if (['yes', 'automatic', '24/7', 'sunset-sunrise', 'dusk-dawn'].includes(lit)) return 'lit';
  if (['no', 'disused'].includes(lit)) return 'unlit';
  return 'unknown';
}
function fromOsmInfrastructure(tags: Record<string, string> = {}): Infrastructure {
  const highway = tags.highway;
  if (['footway', 'path', 'pedestrian', 'steps'].includes(highway ?? '')) return 'present';
  if (tags.foot === 'no' || tags.sidewalk === 'no') return 'limited';
  if (tags.foot === 'yes' || ['yes', 'both', 'left', 'right'].includes(tags.sidewalk ?? '')) return 'present';
  return 'unknown';
}

type OSMResponse = {
  elements?: {
    type?: string;
    lon?: number;
    lat?: number;
    tags?: Record<string, string>;
    geometry?: { lon: number; lat: number }[];
  }[];
};

const OVERPASS_ENDPOINTS = [
  'https://ovp.dresel.systems/api-as/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

async function fetchOverpass(q: string): Promise<OSMResponse> {
  let lastError: Error = new Error('All Overpass servers failed');

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log('Trying Overpass:', endpoint);

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'LIGHTUP-student-prototype/0.2',
        },
        body: `data=${encodeURIComponent(q)}`,
        signal: AbortSignal.timeout(25000),
      });

      if (!res.ok) {
        throw new Error(`Overpass ${res.status}`);
      }

      return await res.json() as OSMResponse;
    } catch (error) {
      lastError = error instanceof Error
        ? error
        : new Error('Unknown Overpass error');

      console.warn(
        `Overpass server failed (${endpoint}):`,
        lastError.message
      );
    }
  }

  throw lastError;
}

async function osmLookups(routes: RouteResult[]): Promise<{ lighting: LightingLookup; infrastructure: (lng: number, lat: number) => Infrastructure }> {
  const all = routes.flatMap(r => r.geometry.coordinates);
  const pad = 0.0003;
  const lngs = all.map(c => c[0]), lats = all.map(c => c[1]);
  const bbox = [Math.min(...lats) - pad, Math.min(...lngs) - pad, Math.max(...lats) + pad, Math.max(...lngs) + pad].join(',');
  // Only ways with explicit relevant tags are used. Missing OSM tags remain unknown.
  const q = `[out:json][timeout:25];(
  way["highway"]["lit"](${bbox});
  way["highway"]["sidewalk"](${bbox});
  way["highway"]["foot"](${bbox});
  way["highway"~"^(footway|path|pedestrian|steps)$"](${bbox});
  node["highway"="street_lamp"](${bbox});
  node["man_made"="street_lamp"](${bbox});
);out tags geom;`;
  const data = await fetchOverpass(q);
  const lightLines: OSMLine[] = [];
  const infraLines: OSMLine[] = [];
  const lampPoints: [number, number][] = [];

for (const element of data.elements ?? []) {
  if (
    element.type === 'node' &&
    (element.tags?.highway === 'street_lamp' ||
     element.tags?.man_made === 'street_lamp') &&
    typeof element.lon === 'number' &&
    typeof element.lat === 'number'
  ) {
    lampPoints.push([element.lon, element.lat]);
  }
}
  for (const way of data.elements ?? []) {
    const tags = way.tags ?? {};
    const geometry = way.geometry ?? [];
    const light = tags.lit ? fromOsmLighting(tags.lit) : null;
    const infra = fromOsmInfrastructure(tags);
    for (let i = 1; i < geometry.length; i++) {
      const a: [number, number] = [geometry[i - 1].lon, geometry[i - 1].lat];
      const b: [number, number] = [geometry[i].lon, geometry[i].lat];
      if (light) lightLines.push({ a, b, status: light });
      if (infra !== 'unknown') infraLines.push({ a, b, status: infra });
    }
  }
  const nearest = <T extends Lighting | Infrastructure>(lines: OSMLine[], fallback: T): ((lng: number, lat: number) => T) => (lng, lat) => {
    let best = Infinity, status: T = fallback;
    for (const line of lines) {
      const distance = pointToSegmentM([lng, lat], line.a, line.b);
      if (distance < best) { best = distance; status = line.status as T; }
    }
    return best <= SCORING.matchRadiusM ? status : fallback;
  };
  return {
  lighting: nearest<Lighting>(lightLines, 'unknown'),
  infrastructure: nearest<Infrastructure>(infraLines, 'unknown'),
};
}

export async function getLighting(routes: RouteResult[], demo: boolean): Promise<LightingData> {
  if (demo) return { lookup: demoLighting, infrastructureLookup: demoInfrastructure, source: 'demo' };
  try {
    const lookups = await osmLookups(routes);
    return { lookup: lookups.lighting, infrastructureLookup: lookups.infrastructure, source: 'osm' };
  } catch (error) {
    console.warn('OpenStreetMap condition lookup failed:', (error as Error).message);
    return { lookup: () => 'unknown', infrastructureLookup: () => 'unknown', source: 'unavailable' };
  }
}

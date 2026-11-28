
import { pointToSegmentM } from './geo';
import { SCORING } from '../config/scoring';
import type { Infrastructure, Lighting, RouteResult } from '../types';
import type { LightingLookup } from './scoring/engine';

export interface LightingData {
  lookup: LightingLookup;
  infrastructureLookup: (lng: number, lat: number) => Infrastructure;
  streetLights: [number, number][];
  source: 'osm' | 'demo' | 'unavailable';
}

type OSMLine = {
  a: [number, number];
  b: [number, number];
  status: Lighting | Infrastructure;
};

type OSMElement = {
  type?: string;
  lon?: number;
  lat?: number;
  tags?: Record<string, string>;
  geometry?: { lon: number; lat: number }[];
};

type OSMResponse = {
  elements?: OSMElement[];
};

// --------------------------------------------------
// DEMO DATA
// Synthetic data for testing only.
// Never represent it as actual street observations.
// --------------------------------------------------

function cellHash(x: number, y: number): number {
  let n =
    Math.imul(x, 73856093) ^
    Math.imul(y, 19349663);

  n = Math.imul(n ^ (n >>> 13), 1274126177);

  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const demoLighting: LightingLookup = (lng, lat) => {
  const r = cellHash(
    Math.round(lng * 2000),
    Math.round(lat * 2000)
  );

  return r < 0.4
    ? 'lit'
    : r < 0.55
      ? 'limited'
      : r < 0.7
        ? 'unlit'
        : 'unknown';
};

const demoInfrastructure = (
  lng: number,
  lat: number
): Infrastructure => {
  const r = cellHash(
    Math.round(lng * 1700) + 31,
    Math.round(lat * 1700) - 17
  );

  return r < 0.55
    ? 'present'
    : r < 0.72
      ? 'limited'
      : 'unknown';
};

// --------------------------------------------------
// OPENSTREETMAP DATA CONVERSION
// --------------------------------------------------

function fromOsmLighting(lit?: string): Lighting {
  if (!lit) return 'unknown';

  const value = lit.toLowerCase().trim();

  if (
    ['yes', 'automatic', '24/7', 'sunset-sunrise', 'dusk-dawn']
      .includes(value)
  ) {
    return 'lit';
  }

  if (['no', 'disused'].includes(value)) {
    return 'unlit';
  }

  return 'unknown';
}

function fromOsmInfrastructure(
  tags: Record<string, string> = {}
): Infrastructure {
  const highway = tags.highway;

  if (
    ['footway', 'path', 'pedestrian', 'steps']
      .includes(highway ?? '')
  ) {
    return 'present';
  }

  if (tags.foot === 'no' || tags.sidewalk === 'no') {
    return 'limited';
  }

  if (
    tags.foot === 'yes' ||
    ['yes', 'both', 'left', 'right']
      .includes(tags.sidewalk ?? '')
  ) {
    return 'present';
  }

  return 'unknown';
}

// --------------------------------------------------
// OVERPASS API
// --------------------------------------------------

const OVERPASS_ENDPOINTS = [
  'https://ovp.dresel.systems/api-as/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

async function fetchOverpass(
  query: string
): Promise<OSMResponse> {
  let lastError: Error = new Error(
    'All Overpass servers failed'
  );

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log('[LIGHTUP] Trying Overpass:', endpoint);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'LIGHTUP-student-prototype/0.3',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(25000),
      });

      if (!response.ok) {
        throw new Error(`Overpass HTTP ${response.status}`);
      }

      const data = await response.json() as OSMResponse;

      if (!Array.isArray(data.elements)) {
        throw new Error('Invalid Overpass response');
      }

      console.log(
        '[LIGHTUP] Overpass request successful:',
        endpoint
      );

      return data;

    } catch (error) {
      lastError = error instanceof Error
        ? error
        : new Error('Unknown Overpass error');

      console.warn(
        `[LIGHTUP] Overpass failed (${endpoint}):`,
        lastError.message
      );
    }
  }

  throw lastError;
}

// --------------------------------------------------
// OSM LOOKUPS
// --------------------------------------------------

async function osmLookups(
  routes: RouteResult[]
): Promise<{
  lighting: LightingLookup;
  infrastructure: (lng: number, lat: number) => Infrastructure;
  streetLights: [number, number][];
  hasLightingData: boolean;
}> {
  const allCoordinates = routes.flatMap(
    route => route.geometry.coordinates
  );

  if (allCoordinates.length === 0) {
    throw new Error('No route coordinates available');
  }

  const validCoordinates = allCoordinates.filter(
    coordinate =>
      Number.isFinite(coordinate[0]) &&
      Number.isFinite(coordinate[1])
  );

  if (validCoordinates.length === 0) {
    throw new Error('No valid route coordinates available');
  }

  // Expand search area around the route.
  const pad = 0.001;

  const lngs = validCoordinates.map(c => c[0]);
  const lats = validCoordinates.map(c => c[1]);

  // Overpass bbox: south, west, north, east.
  const bbox = [
    Math.min(...lats) - pad,
    Math.min(...lngs) - pad,
    Math.max(...lats) + pad,
    Math.max(...lngs) + pad,
  ].join(',');

  console.log('[LIGHTUP] OSM BBOX:', bbox);

  console.log(
    '[LIGHTUP] OSM ROUTE COORDINATES:',
    validCoordinates.length
  );

  const query = `
    [out:json][timeout:25];
    (
      way["highway"](${bbox});
      node["highway"="street_lamp"](${bbox});
      node["man_made"="street_lamp"](${bbox});
    );
    out tags geom;
  `;

  const data = await fetchOverpass(query);

  const lightLines: OSMLine[] = [];
  const infraLines: OSMLine[] = [];
  const lampPoints: [number, number][] = [];

  const elements = data.elements ?? [];

  // Extract street-light locations.
  for (const element of elements) {
    const isStreetLamp =
      element.tags?.highway === 'street_lamp' ||
      element.tags?.man_made === 'street_lamp';

    if (
      element.type === 'node' &&
      isStreetLamp &&
      typeof element.lon === 'number' &&
      typeof element.lat === 'number'
    ) {
      lampPoints.push([element.lon, element.lat]);
    }
  }

  // Extract road lighting and infrastructure.
  for (const way of elements) {
    if (way.type !== 'way') continue;

    const tags = way.tags ?? {};
    const geometry = way.geometry ?? [];

    const light = tags.lit
      ? fromOsmLighting(tags.lit)
      : null;

    const infrastructure = fromOsmInfrastructure(tags);

    for (let i = 1; i < geometry.length; i++) {
      const previous = geometry[i - 1];
      const current = geometry[i];

      if (
        !Number.isFinite(previous.lon) ||
        !Number.isFinite(previous.lat) ||
        !Number.isFinite(current.lon) ||
        !Number.isFinite(current.lat)
      ) {
        continue;
      }

      const a: [number, number] = [
        previous.lon,
        previous.lat,
      ];

      const b: [number, number] = [
        current.lon,
        current.lat,
      ];

      if (light !== null && light !== 'unknown') {
        lightLines.push({
          a,
          b,
          status: light,
        });
      }

      if (infrastructure !== 'unknown') {
        infraLines.push({
          a,
          b,
          status: infrastructure,
        });
      }
    }
  }

  const lightingWayCount = elements.filter(
    element =>
      element.type === 'way' &&
      typeof element.tags?.lit === 'string'
  ).length;

  const infrastructureWayCount = elements.filter(
    element =>
      element.type === 'way' &&
      Boolean(element.tags?.highway)
  ).length;

  console.log('[LIGHTUP] OSM LIGHTING DEBUG:', {
    totalElements: elements.length,
    lightingWays: lightingWayCount,
    lightingSegments: lightLines.length,
    infrastructureWays: infrastructureWayCount,
    infrastructureSegments: infraLines.length,
    streetLampPoints: lampPoints.length,
    bbox,
  });

  // Find the closest mapped road segment.
  const nearest = <T extends Lighting | Infrastructure>(
    lines: OSMLine[],
    fallback: T
  ): ((lng: number, lat: number) => T) => {
    return (lng, lat) => {
      let bestDistance = Infinity;
      let bestStatus: T = fallback;

      for (const line of lines) {
        const distance = pointToSegmentM(
          [lng, lat],
          line.a,
          line.b
        );

        if (distance < bestDistance) {
          bestDistance = distance;
          bestStatus = line.status as T;
        }
      }

      return bestDistance <= SCORING.matchRadiusM
        ? bestStatus
        : fallback;
    };
  };

  return {
    lighting: nearest<Lighting>(lightLines, 'unknown'),

    infrastructure: nearest<Infrastructure>(
      infraLines,
      'unknown'
    ),

    streetLights: lampPoints,

    hasLightingData: lightLines.length > 0,
  };
}

// --------------------------------------------------
// MAIN LIGHTING FUNCTION
// --------------------------------------------------

export async function getLighting(
  routes: RouteResult[],
  demo: boolean
): Promise<LightingData> {

  // 1. Manually requested demo mode.
  if (demo) {
    console.log('[LIGHTUP] Manual DEMO mode enabled');

    return {
      lookup: demoLighting,
      infrastructureLookup: demoInfrastructure,
      streetLights: [],
      source: 'demo',
    };
  }

  try {
    // 2. Try real OpenStreetMap data.
    const lookups = await osmLookups(routes);

    // 3. If no explicit lighting segments exist,
    // use synthetic demo data for testing.
    if (!lookups.hasLightingData) {
      console.warn(
        '[LIGHTUP] No OSM lighting data found. Using DEMO data.'
      );

      return {
        lookup: demoLighting,
        infrastructureLookup: demoInfrastructure,
        streetLights: [],
        source: 'demo',
      };
    }

    // 4. Real OSM lighting data is available.
    console.log('[LIGHTUP] Using OSM lighting data');

    return {
      lookup: lookups.lighting,
      infrastructureLookup: lookups.infrastructure,
      streetLights: lookups.streetLights,
      source: 'osm',
    };

  } catch (error) {
    // 5. OSM API failed. Use demo data.
    console.warn(
      '[LIGHTUP] OSM failed. Using DEMO data:',
      error instanceof Error ? error.message : error
    );

    return {
      lookup: demoLighting,
      infrastructureLookup: demoInfrastructure,
      streetLights: [],
      source: 'demo',
    };
  }
}

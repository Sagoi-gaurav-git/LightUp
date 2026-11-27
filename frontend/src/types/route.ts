// Mirrors backend/src/types.ts. Keep the two in sync.
export type Lighting = 'lit' | 'limited' | 'unlit' | 'failure' | 'unknown';
export type Infrastructure = 'present' | 'limited' | 'unknown';

export interface Assessment {
  score: number;
  penalty: number;
  factors: { L: number; H: number; I: number; U: number };
  coverage: number;
  infrastructureCoverage: number;
  infrastructureShares: Record<Infrastructure, number>;
  confidence: 'high' | 'medium' | 'low';
  shares: Record<Lighting, number>;
  segments: { coordinates: [number, number][]; lighting: Lighting; lengthM: number }[];
  reasons: string[];
}

export interface RouteResult {
  id: string;
  distanceMeters: number;
  durationSeconds: number;
  geometry: { type: 'LineString'; coordinates: [number, number][] }; // [lng, lat]
  assessment?: Assessment;
}

export interface Recommendation {
  fastestId: string;
  conditionId: string;
  tradeoff: string;
}

export interface RoutesResponse {
  routes: RouteResult[];
  provider: 'openrouteservice' | 'demo';
  alternativesAvailable: boolean;
  isSynthetic: boolean;
  lightingSource: 'osm' | 'demo' | 'unavailable';
  recommendation?: Recommendation;
  notice?: string;
}

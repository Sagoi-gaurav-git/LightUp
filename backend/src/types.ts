export interface LatLng { lat: number; lng: number }
export type Lighting = 'lit' | 'limited' | 'unlit' | 'failure' | 'unknown';
export type Infrastructure = 'present' | 'limited' | 'unknown';
export interface Segment { coordinates: [number, number][]; lighting: Lighting; lengthM: number }
export interface Factors { L: number; H: number; I: number; U: number }
export interface Assessment {
  score: number;            // 0-100, ESTIMATED route condition (not a safety probability)
  penalty: number;          // P, 0-1
  factors: Factors;
  coverage: number;         // share of route length with recorded lighting info, 0-1
  infrastructureCoverage: number;
  infrastructureShares: Record<Infrastructure, number>;
  confidence: 'high' | 'medium' | 'low';
  shares: Record<Lighting, number>; // share of route length per status, 0-1
  segments: Segment[];
  reasons: string[];
}
export interface RouteResult {
  id: string;
  distanceMeters: number;
  durationSeconds: number;
  geometry: { type: 'LineString'; coordinates: [number, number][] }; // [lng, lat]
  assessment?: Assessment;
}
export interface Recommendation { fastestId: string; conditionId: string; tradeoff: string }
export interface RoutesResponse {
  routes: RouteResult[];
  provider: 'openrouteservice' | 'demo';
  alternativesAvailable: boolean;
  isSynthetic: boolean;
  lightingSource: 'osm' | 'demo' | 'unavailable';
  recommendation?: Recommendation;
  notice?: string;
}

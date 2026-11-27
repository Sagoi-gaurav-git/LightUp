import { haversine } from '../mockRoutes';
import { pointToSegmentM } from '../geo';
import type { Assessment, Infrastructure, Lighting, Segment, Recommendation } from '../../types';
import type { ScoringConfig } from '../../config/scoring';

export type LightingLookup = (lng: number, lat: number) => Lighting;
export interface Hazard { lat: number; lng: number; severity: number } // VERIFIED hazards only

const pct = (x: number) => `${Math.round(x * 100)}%`;
const emptyShares = (): Record<Lighting, number> => ({ lit: 0, limited: 0, unlit: 0, failure: 0, unknown: 0 });

// Pure function: same input always gives the same output, so it is easy to unit-test.
export function scoreRoute(coords: [number, number][], lookup: LightingLookup, hazards: Hazard[], cfg: ScoringConfig, infrastructureLookup: (lng: number, lat: number) => Infrastructure = () => 'unknown'): Assessment {
  const len = emptyShares(); // metres per status, converted to shares below
  const segments: Segment[] = [];
  const infrastructureLength: Record<Infrastructure, number> = { present: 0, limited: 0, unknown: 0 };
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    const [a, b] = [coords[i - 1], coords[i]];
    const m = haversine({ lng: a[0], lat: a[1] }, { lng: b[0], lat: b[1] });
    const midpointLng = (a[0] + b[0]) / 2, midpointLat = (a[1] + b[1]) / 2;
    const status = lookup(midpointLng, midpointLat);
    infrastructureLength[infrastructureLookup(midpointLng, midpointLat)] += m;
    len[status] += m; total += m;
    const last = segments[segments.length - 1];
    if (last && last.lighting === status) { last.coordinates.push(b); last.lengthM += m; }
    else segments.push({ coordinates: [a, b], lighting: status, lengthM: m });
  }
  const safeTotal = total || 1;
  const known = total - len.unknown;
  const L = known > 0 ? (len.limited * cfg.limitedWeight + len.unlit + len.failure) / known : 0;
  const U = len.unknown / safeTotal;
  let hazardPoints = 0;
  for (const h of hazards) {
    const near = coords.some((c, i) => i > 0 && pointToSegmentM([h.lng, h.lat], coords[i - 1], c) <= cfg.hazardRadiusM);
    if (near) hazardPoints += h.severity;
  }
  const H = Math.min(1, hazardPoints / cfg.hazardSaturation);
  const infrastructureKnown = total - infrastructureLength.unknown;
  const I = infrastructureKnown > 0 ? infrastructureLength.limited / infrastructureKnown : 0;
  const w = cfg.weights;
  const penalty = w.L * L + w.H * H + w.I * I + w.U * U;
  const coverage = known / safeTotal;
  const confidence = coverage >= cfg.confidence.high ? 'high' : coverage >= cfg.confidence.medium ? 'medium' : 'low';
  const shares = emptyShares();
  (Object.keys(len) as Lighting[]).forEach(k => (shares[k] = len[k] / safeTotal));
  const infrastructureShares = { present: infrastructureLength.present / safeTotal, limited: infrastructureLength.limited / safeTotal, unknown: infrastructureLength.unknown / safeTotal };

  const reasons: string[] = [];
  if (shares.lit > 0) reasons.push(`${pct(shares.lit)} of this route is recorded as lit.`);
  if (shares.limited > 0) reasons.push(`${pct(shares.limited)} has limited lighting.`);
  if (shares.unlit + shares.failure > 0) reasons.push(`${pct(shares.unlit + shares.failure)} is recorded as unlit or has a lighting problem.`);
  if (shares.unknown > 0) reasons.push(`${pct(shares.unknown)} has no lighting information. That is "unknown", not "dark".`);
  if (infrastructureShares.present > 0) reasons.push(`${pct(infrastructureShares.present)} has mapped pedestrian infrastructure (such as footways or tagged sidewalks).`);
  if (infrastructureShares.limited > 0) reasons.push(`${pct(infrastructureShares.limited)} has an explicit OSM tag indicating limited pedestrian infrastructure.`);
  if (infrastructureShares.unknown > 0) reasons.push(`${pct(infrastructureShares.unknown)} has no mapped pedestrian-infrastructure detail.`);
  reasons.push(hazards.length === 0 ? 'No approved community condition reports are on file for this area yet.' : hazardPoints > 0 ? 'Approved community condition reports are near this route.' : 'No approved community condition reports were found near this route.');
  return { score: Math.round(100 * (1 - penalty)), penalty, factors: { L, H, I, U }, coverage, infrastructureCoverage: infrastructureKnown / safeTotal, infrastructureShares, confidence, shares, segments, reasons };
}

interface Candidate { id: string; durationSeconds: number; score: number }

// Picks the fastest route and the best-conditions route WITHOUT hiding the trade-off.
export function compareRoutes(routes: Candidate[], cfg: ScoringConfig): Recommendation {
  const fastest = routes.reduce((a, b) => (b.durationSeconds < a.durationSeconds ? b : a));
  const eligible = routes.filter(r => r.durationSeconds <= fastest.durationSeconds * cfg.maxDetourRatio);
  const best = eligible.reduce((a, b) => (b.score > a.score || (b.score === a.score && b.durationSeconds < a.durationSeconds) ? b : a));
  let tradeoff = 'The fastest route also has the best recorded conditions among the options.';
  if (best.id !== fastest.id) {
    const extraMin = Math.max(1, Math.round((best.durationSeconds - fastest.durationSeconds) / 60));
    const gain = best.score - fastest.score;
    tradeoff = gain > 0
      ? `The condition-prioritised route adds about ${extraMin} min and scores ${gain} points higher on recorded conditions. You decide if it is worth it.`
      : `The fastest route is also the best-scoring one.`;
  }
  return { fastestId: fastest.id, conditionId: best.id, tradeoff };
}

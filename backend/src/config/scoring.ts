// All scoring assumptions live here. They are engineering assumptions,
// NOT scientifically validated safety metrics. Change them freely.
export const SCORING = {
  weights: { L: 0.40, H: 0.30, I: 0.20, U: 0.10 }, // must sum to 1
  limitedWeight: 0.5,       // "limited" lighting counts as half-bad
  hazardRadiusM: 30,        // a verified hazard counts if within this distance of the route
  hazardSaturation: 3,      // this many severity points = maximum hazard concern
  matchRadiusM: 25,         // how close an OSM way must be to a route segment
  maxDetourRatio: 1.5,      // never recommend a route >50% slower than the fastest
  confidence: { high: 0.7, medium: 0.4 }, // coverage thresholds
};
export type ScoringConfig = typeof SCORING;

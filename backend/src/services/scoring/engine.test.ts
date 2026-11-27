import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreRoute, compareRoutes } from './engine';
import { SCORING } from '../../config/scoring';

const line: [number, number][] = [[72.58, 23.03], [72.581, 23.03], [72.582, 23.03], [72.583, 23.03]];

test('fully lit route scores 100 with high confidence', () => {
  const a = scoreRoute(line, () => 'lit', [], SCORING);
  assert.equal(a.score, 100); assert.equal(a.confidence, 'high');
});
test('fully unlit route scores 100 - 40 = 60 (L=1 only)', () => {
  const a = scoreRoute(line, () => 'unlit', [], SCORING);
  assert.equal(a.score, 60); assert.equal(a.factors.L, 1);
});
test('unknown lighting is NOT treated as dark: L stays 0, coverage 0, low confidence', () => {
  const a = scoreRoute(line, () => 'unknown', [], SCORING);
  assert.equal(a.factors.L, 0); assert.equal(a.factors.U, 1);
  assert.equal(a.coverage, 0); assert.equal(a.confidence, 'low');
  assert.ok(a.score > 60, 'unknown must score better than confirmed unlit');
});
test('a verified hazard on the route lowers the score', () => {
  const clean = scoreRoute(line, () => 'lit', [], SCORING);
  const hit = scoreRoute(line, () => 'lit', [{ lng: 72.5815, lat: 23.03, severity: 3 }], SCORING);
  assert.equal(hit.factors.H, 1); assert.ok(hit.score < clean.score);
});
test('a far-away hazard is ignored', () => {
  const a = scoreRoute(line, () => 'lit', [{ lng: 72.7, lat: 23.2, severity: 3 }], SCORING);
  assert.equal(a.factors.H, 0);
});
test('weights sum to 1', () => {
  const w = SCORING.weights; assert.ok(Math.abs(w.L + w.H + w.I + w.U - 1) < 1e-9);
});
test('compareRoutes refuses an excessive detour', () => {
  const r = compareRoutes([{ id: 'a', durationSeconds: 600, score: 50 }, { id: 'b', durationSeconds: 1200, score: 95 }], SCORING);
  assert.equal(r.conditionId, 'a');
});
test('compareRoutes explains the trade-off for a reasonable detour', () => {
  const r = compareRoutes([{ id: 'a', durationSeconds: 600, score: 50 }, { id: 'b', durationSeconds: 780, score: 80 }], SCORING);
  assert.equal(r.conditionId, 'b'); assert.match(r.tradeoff, /3 min.*30 points/);
});

test('explicitly limited pedestrian infrastructure lowers the infrastructure factor', () => {
  const unknown = scoreRoute(line, () => 'lit', [], SCORING);
  const limited = scoreRoute(line, () => 'lit', [], SCORING, () => 'limited');
  assert.equal(limited.factors.I, 1);
  assert.ok(limited.score < unknown.score);
});

test('unknown pedestrian infrastructure is not treated as limited', () => {
  const unknown = scoreRoute(line, () => 'lit', [], SCORING, () => 'unknown');
  assert.equal(unknown.factors.I, 0);
  assert.equal(unknown.infrastructureCoverage, 0);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_POLICY, SCENARIOS, evaluateRelease } from './model.mjs';

test('a healthy candidate is ready and a slow candidate fails both startup checks', () => {
  assert.equal(evaluateRelease(SCENARIOS.ready, DEFAULT_POLICY).ready, true);
  const slow = evaluateRelease(SCENARIOS.startup, DEFAULT_POLICY);
  assert.equal(slow.ready, false);
  assert.equal(slow.startup.baselineP95, 831);
  assert.equal(slow.startup.candidateP95, 937);
  assert.deepEqual(slow.checks.filter(check => check.state === 'fail').map(check => check.key), ['budget', 'regression']);
});

test('startup performance cannot compensate for instability or low coverage', () => {
  const result = evaluateRelease(SCENARIOS.stability, DEFAULT_POLICY);
  assert.equal(result.ready, false);
  assert.deepEqual(result.checks.filter(check => check.state === 'fail').map(check => check.key), ['stability', 'coverage']);
});

test('insufficient samples hold a build even when its measured timings satisfy the limits', () => {
  const result = evaluateRelease(SCENARIOS.thin, DEFAULT_POLICY);
  assert.equal(result.startup.withinBudget, true);
  assert.equal(result.ready, false);
  assert.deepEqual(result.checks.filter(check => check.state === 'insufficient').map(check => check.key), ['budget', 'regression']);
});

test('a changed policy changes the decision and rejects an invalid sample threshold', () => {
  const relaxed = { ...DEFAULT_POLICY, budget: 950, maxRegression: 13 };
  assert.equal(evaluateRelease(SCENARIOS.startup, relaxed).ready, true);
  assert.throws(() => evaluateRelease(SCENARIOS.ready, { ...DEFAULT_POLICY, minSamples: 19.5 }), /threshold/);
});

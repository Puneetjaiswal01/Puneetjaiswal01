import { compareStartup } from '../../model.mjs';

export const DEFAULT_POLICY = Object.freeze({
  budget: 850,
  maxRegression: 5,
  minCrashFree: 99.8,
  minCoverage: 80,
  minSamples: 20,
});

const baseline = [
  579, 601, 618, 631, 645, 657, 660, 665, 673, 683, 689, 691,
  699, 706, 712, 719, 722, 728, 732, 737, 742, 745, 753, 760,
  767, 773, 780, 788, 794, 808, 831, 856,
];

const healthy = baseline.map((duration, index) => duration - 29 - index % 7);
const slower = baseline.map((duration, index) => duration + 22 + Math.max(0, index - 18) * 7);

export const SCENARIOS = {
  ready: {
    build: '5.8.0-rc.4',
    baseline,
    candidate: healthy,
    sessions: 6000,
    sessionsWithCrash: 7,
    coverage: 84.6,
  },
  startup: {
    build: '5.8.0-rc.5',
    baseline,
    candidate: slower,
    sessions: 6000,
    sessionsWithCrash: 7,
    coverage: 84.6,
  },
  stability: {
    build: '5.8.0-rc.6',
    baseline,
    candidate: healthy,
    sessions: 4200,
    sessionsWithCrash: 22,
    coverage: 78.2,
  },
  thin: {
    build: '5.8.0-rc.7',
    baseline,
    candidate: healthy.filter((_, index) => index % 3 === 0),
    sessions: 386,
    sessionsWithCrash: 0,
    coverage: 84.6,
  },
};

const policyFields = {
  budget: { min: 1, max: 600000, integer: true },
  maxRegression: { min: 0, max: 100 },
  minCrashFree: { min: 0, max: 100 },
  minCoverage: { min: 0, max: 100 },
  minSamples: { min: 5, max: 5000, integer: true },
};

export function evaluateRelease(telemetry, policy) {
  for (const [key, { min, max, integer }] of Object.entries(policyFields)) {
    const value = policy[key];
    if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
      throw new Error('Check that every threshold is within the range shown in the policy.');
    }
  }

  const startup = compareStartup(
    telemetry.baseline.join(','),
    telemetry.candidate.join(','),
    policy.budget,
    policy.maxRegression,
  );
  const crashFree = (telemetry.sessions - telemetry.sessionsWithCrash) / telemetry.sessions * 100;
  const counts = { baseline: telemetry.baseline.length, candidate: telemetry.candidate.length };
  const enoughSamples = Math.min(counts.baseline, counts.candidate) >= policy.minSamples;
  const checks = [
    { key: 'samples', label: 'Startup sample size', state: enoughSamples ? 'pass' : 'fail' },
    { key: 'budget', label: 'Absolute startup budget', state: startupState(startup.withinBudget, enoughSamples) },
    { key: 'regression', label: 'Startup regression', state: startupState(startup.withinRegression, enoughSamples) },
    { key: 'stability', label: 'Crash-free sessions', state: crashFree >= policy.minCrashFree ? 'pass' : 'fail' },
    { key: 'coverage', label: 'Line coverage', state: telemetry.coverage >= policy.minCoverage ? 'pass' : 'fail' },
  ];

  return {
    startup,
    crashFree,
    counts,
    checks,
    ready: checks.every(check => check.state === 'pass'),
  };
}

function startupState(passed, enoughSamples) {
  if (!enoughSamples) return 'insufficient';
  return passed ? 'pass' : 'fail';
}

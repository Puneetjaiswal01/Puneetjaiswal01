export function parseMinorUnits(value) {
  const input = value.trim();
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(input)) {
    throw new Error('Enter an amount with up to two decimal places.');
  }
  const [whole, fraction = ''] = input.split('.');
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (minor === 0) throw new Error('Enter an amount greater than zero.');
  return minor;
}

export function expenseTotals(entries) {
  const categories = new Map();
  let total = 0;
  for (const { category, minor } of entries) {
    total += minor;
    categories.set(category, (categories.get(category) ?? 0) + minor);
  }
  return { total, categories };
}

export function startSync() {
  return { note: 'Meet at the station', revision: 1, pending: null, conflict: false };
}

export function queueEdit(state, note) {
  return { ...state, pending: { note, base: state.pending?.base ?? state.revision } };
}

export function editServer(state) {
  const revision = state.revision + 1;
  return { ...state, revision, note: `Server edit · revision ${revision}` };
}

export function syncEdit(state) {
  if (!state.pending) return state;
  if (state.pending.base !== state.revision) return { ...state, conflict: true };
  return applyPending(state);
}

export function resolveEdit(state, keepLocal) {
  if (!state.conflict || !state.pending) return state;
  return keepLocal ? applyPending(state) : { ...state, pending: null, conflict: false };
}

function applyPending(state) {
  return { note: state.pending.note, revision: state.revision + 1, pending: null, conflict: false };
}

function parseSamples(value) {
  const tokens = value.trim().split(/\s*,\s*|\s+/);
  if (tokens.length < 5 || tokens.length > 5000 || tokens.some(token => !/^\d+(?:\.\d+)?$/.test(token) || Number(token) <= 0 || Number(token) > 600000)) {
    throw new Error('Enter 5–5,000 positive startup timings in milliseconds per build.');
  }
  return tokens.map(Number).sort((left, right) => left - right);
}

export function compareStartup(baseline, candidate, budget, maxRegression) {
  if (!Number.isFinite(budget) || budget <= 0 || budget > 600000 || !Number.isFinite(maxRegression) || maxRegression < 0 || maxRegression > 100) {
    throw new Error('Enter a positive budget and a regression limit from 0 to 100%.');
  }
  const p95 = samples => samples[Math.ceil(samples.length * 0.95) - 1];
  const baselineP95 = p95(parseSamples(baseline));
  const candidateP95 = p95(parseSamples(candidate));
  const change = (candidateP95 - baselineP95) / baselineP95 * 100;
  return {
    baselineP95, candidateP95, change,
    withinBudget: candidateP95 <= budget,
    withinRegression: candidateP95 <= baselineP95 * (1 + maxRegression / 100) + Number.EPSILON * baselineP95,
  };
}

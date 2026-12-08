import assert from 'node:assert/strict';
import test from 'node:test';
import { compareStartup, editServer, expenseTotals, parseMinorUnits, queueEdit, resolveEdit, startSync, syncEdit } from './model.mjs';

test('records exact minor units, groups expenses, and rejects invalid amounts', () => {
  const first = parseMinorUnits('0.10');
  const second = parseMinorUnits('0.20');
  const total = expenseTotals([{ category: 'Food', minor: first }, { category: 'Food', minor: second }]);
  assert.equal(total.total, 30);
  assert.equal(total.categories.get('Food'), 30);
  for (const invalid of ['0', '1.001', '1e3', '-1', '10000000']) assert.throws(() => parseMinorUnits(invalid));
});

test('syncs a queued edit once and preserves the original base for an updated draft', () => {
  const saved = syncEdit(queueEdit(startSync(), 'New note'));
  assert.deepEqual(saved, { note: 'New note', revision: 2, pending: null, conflict: false });
  assert.equal(syncEdit(saved), saved);
  const updated = queueEdit(editServer(queueEdit(startSync(), 'Queued')), 'Edited');
  assert.equal(updated.pending.base, 1);
  assert.equal(syncEdit(updated).conflict, true);
});

test('resolves both sides of a competing edit', () => {
  const state = syncEdit(editServer(queueEdit(startSync(), 'Local note')));
  assert.equal(state.conflict, true);
  assert.equal(resolveEdit(state, true).revision, 3);
  assert.equal(resolveEdit(state, true).note, 'Local note');
  assert.equal(resolveEdit(state, false).revision, 2);
  assert.match(resolveEdit(state, false).note, /Server edit/);
  assert.equal(resolveEdit(state, false).pending, null);
});

test('uses nearest-rank p95 and evaluates the two limits independently', () => {
  const baseline = '100 100 100 100 100';
  const candidate = '100, 100, 100, 100, 110';
  const result = compareStartup(baseline, candidate, 110, 10);
  assert.equal(result.candidateP95, 110);
  assert.equal(result.withinBudget, true);
  assert.equal(result.withinRegression, true);
  const blocked = compareStartup(baseline, candidate, 109, 9);
  assert.equal(blocked.withinBudget, false);
  assert.equal(blocked.withinRegression, false);
  assert.throws(() => compareStartup(baseline, '1, 2,0,3,4', 200, 10));
  assert.throws(() => compareStartup(baseline, candidate, 0, 10));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { defaults, scenarios, simulate, systems } from './model.mjs';

test('every preset obeys storage and energy conservation for each reserve setting', () => {
  for (const [scenario, mission] of Object.entries(scenarios)) {
    for (const reserve of [0, 20, 50, 100]) {
      const result = simulate({ scenario, reserve });
      assert.equal(result.samples.length, mission.hours);
      assert.ok(result.samples.every(sample => sample.battery >= 0 && sample.battery <= mission.battery));
      assert.ok(Math.abs(mission.initial + result.solarEnergy - result.usedEnergy - result.spilledEnergy - result.finalBattery) <= 0.02);
      assert.equal(result.unserved, result.samples.reduce((total, sample) => total + sample.unserved, 0));
      assert.ok(result.samples.every(sample => sample.delivered + sample.unserved === sample.load));
    }
  }
});

test('a reserve preserves battery for critical systems when discretionary loads compete', () => {
  const scenario = { solar: 0, battery: 50, initial: 50, hours: 2 };
  const protectedRun = simulate({ scenario, reserve: 50, priority: true });
  const unprotectedRun = simulate({ scenario, reserve: 50, priority: false });
  assert.equal(protectedRun.criticalHours, 2);
  assert.equal(unprotectedRun.criticalHours, 1);
  assert.deepEqual(protectedRun.samples[0].shed, ['science', 'greenhouse', 'rovers']);
});

test('solar can run discretionary loads while battery is below a reserve', () => {
  const scenario = { solar: 20, battery: 50, initial: 5, hours: 1 };
  const run = simulate({ scenario, enabled: ['science', 'greenhouse'], reserve: 80 });
  assert.equal(run.unserved, 0);
  assert.equal(run.finalBattery, 9);
  assert.equal(run.criticalHours, 0);
  assert.deepEqual(run.samples[0].offline, ['life-support', 'thermal', 'comms', 'rovers']);
});

test('priority defers discretionary systems while a requested critical system is short', () => {
  const scenario = { solar: 10, battery: 50, initial: 0, hours: 1 };
  const enabled = ['life-support', 'greenhouse'];
  const run = simulate({ scenario, enabled, reserve: 0, priority: true });
  assert.deepEqual(run.samples[0].shed, enabled);
  assert.equal(run.finalBattery, 10);
});

test('disabled systems do not count toward unserved demand but break critical coverage', () => {
  const enabled = defaults.filter(id => id !== 'life-support');
  const result = simulate({ enabled });
  assert.equal(result.criticalHours, 0);
  assert.ok(result.samples.every(sample => sample.load === systems.filter(system => enabled.includes(system.id)).reduce((sum, current) => sum + current.kw, 0)));
  assert.ok(result.samples.every(sample => sample.offline.includes('life-support') && !sample.shed.includes('life-support')));
});

test('scenario decisions are deterministic and input validation rejects nonphysical values', () => {
  assert.deepEqual(simulate({ scenario: 'arrayOffline' }), simulate({ scenario: scenarios.arrayOffline }));
  assert.throws(() => simulate({ scenario: 'unknown' }), RangeError);
  assert.throws(() => simulate({ reserve: 101 }), RangeError);
  assert.throws(() => simulate({ scenario: { ...scenarios.dustStorm, initial: 5000 } }), RangeError);
});

test('mission milestones identify the first critical loss and earliest low battery hour', () => {
  const scenario = { solar: 0, battery: 46, initial: 46, hours: 4 };
  const run = simulate({ scenario, reserve: 50 });

  assert.equal(run.firstCriticalLossHour, 3);
  assert.equal(run.lowestBatteryHour, 2);
  assert.equal(run.samples[run.lowestBatteryHour - 1].battery, 0);
  assert.equal(simulate({ scenario: { ...scenario, solar: 50 } }).firstCriticalLossHour, null);
});

test('disabling optional work shows the energy given up even when unserved demand is zero', () => {
  const scenario = { solar: 50, battery: 50, initial: 0, hours: 2 };
  const allSystems = simulate({ scenario });
  const criticalOnly = simulate({ scenario, enabled: ['life-support', 'thermal', 'comms'] });

  assert.equal(allSystems.unserved, 0);
  assert.equal(criticalOnly.unserved, 0);
  assert.equal(allSystems.discretionaryEnergy, 54);
  assert.equal(criticalOnly.discretionaryEnergy, 0);
});

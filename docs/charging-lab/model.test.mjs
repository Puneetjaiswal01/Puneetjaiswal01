import assert from 'node:assert/strict';
import test from 'node:test';
import { estimateTrip, scenarios, simulate } from './model.mjs';

test('honors power and departure limits across the presets', () => {
  for (const scenario of Object.values(scenarios)) {
    for (const policy of ['fifo', 'deadline']) {
      const result = simulate({ ...scenario, policy });
      assert.ok(result.peak <= scenario.sitePower + 1e-8);
      assert.ok(Math.abs(result.trace.reduce((sum, row) => sum + row.usage / 60, 0) - result.energy) < 1e-8);
      for (const vehicle of result.vehicles) {
        assert.ok(vehicle.delivered <= vehicle.demand + 1e-8);
        if (vehicle.start !== null) assert.ok(vehicle.arrival <= vehicle.start && vehicle.end <= vehicle.departure);
      }
    }
  }
});

test('one vehicle finishes its demand at the expected minute', () => {
  const result = simulate({ count: 1, ports: 1, portPower: 20, sitePower: 20, arrivalGap: 0, energy: 12, dwell: 90 });
  assert.equal(result.completed, 1);
  assert.equal(result.vehicles[0].start, 0);
  assert.equal(result.vehicles[0].end, 30);
  assert.throws(() => simulate({ ...scenarios.fleet, sitePower: 0 }));
});

test('deadline priority changes queue order without displacing an active session', () => {
  const scenario = { count: 5, ports: 1, portPower: 20, sitePower: 20, arrivalGap: 0, energy: 7, dwell: 120 };
  const fifo = simulate(scenario);
  const deadline = simulate({ ...scenario, policy: 'deadline' });
  assert.equal(fifo.vehicles[0].start, 0);
  assert.equal(deadline.vehicles[0].start, 0);
  assert.ok(fifo.vehicles[1].start < fifo.vehicles[4].start);
  assert.ok(deadline.vehicles[4].start < deadline.vehicles[1].start);
});

test('includes detour and arrival reserve when estimating additional energy', () => {
  const result = estimateTrip({ distance: 100, detour: 10, battery: 50, consumption: 20, start: 40, reserve: 10, charger: 14 });
  assert.equal(result.routeEnergy, 22);
  assert.equal(result.topUp, 7);
  assert.equal(result.minutes, 30);
  assert.equal(result.arrival, -4);
  assert.throws(() => estimateTrip({ distance: 1, battery: 50, consumption: 20, start: 40, reserve: 101, detour: 0, charger: 40 }));
});

const MINUTES = 360;

export const scenarios = {
  commuter: { count: 12, ports: 4, portPower: 22, sitePower: 55, arrivalGap: 7, energy: 17, dwell: 125 },
  fleet: { count: 18, ports: 5, portPower: 30, sitePower: 85, arrivalGap: 4, energy: 21, dwell: 105 },
  grid: { count: 10, ports: 5, portPower: 22, sitePower: 28, arrivalGap: 5, energy: 13, dwell: 160 },
};

export function simulate(input) {
  const { count, ports, portPower, sitePower, arrivalGap, energy, dwell, policy = 'fifo' } = input;
  const limits = [[count, 1, 30], [ports, 1, 12], [portPower, 2, 150], [sitePower, 2, 500],
    [arrivalGap, 0, 10], [energy, 3, 60], [dwell, 30, 180]];
  if (limits.some(([value, min, max]) => !Number.isInteger(value) || value < min || value > max)
    || !['fifo', 'deadline'].includes(policy)) throw new RangeError('Adjust inputs to the ranges shown.');
  const vehicles = Array.from({ length: count }, (_, index) => ({
    id: index + 1, arrival: index * arrivalGap,
    departure: index * arrivalGap + Math.max(15, dwell + (index % 4 - 1) * 12),
    demand: energy + (index % 3 - 1) * 2,
    delivered: 0, start: null, end: null,
  }));
  const horizon = Math.max(MINUTES, ...vehicles.map(v => v.departure));
  const trace = [];
  const active = [];
  let peak = 0;
  let maxQueue = 0;
  for (let minute = 0; minute < horizon; minute++) {
    for (let index = active.length - 1; index >= 0; index--) {
      const vehicle = active[index];
      if (vehicle.departure <= minute || vehicle.delivered >= vehicle.demand - 1e-8) {
        vehicle.end ??= minute;
        active.splice(index, 1);
      }
    }
    const queue = vehicles.filter(v => v.start === null && v.arrival <= minute && v.departure > minute);
    if (policy === 'deadline') queue.sort((left, right) => left.departure - right.departure || left.id - right.id);
    while (active.length < ports && queue.length) {
      const vehicle = queue.shift();
      vehicle.start = minute;
      active.push(vehicle);
    }
    const share = active.length ? Math.min(portPower, sitePower / active.length) / 60 : 0;
    let usage = 0;
    for (const vehicle of active) {
      const amount = Math.min(vehicle.demand - vehicle.delivered, share);
      vehicle.delivered += amount;
      usage += amount * 60;
    }
    peak = Math.max(peak, usage);
    maxQueue = Math.max(maxQueue, queue.length);
    trace.push({ minute, usage, queued: queue.length });
  }
  for (const vehicle of active) vehicle.end ??= horizon;
  const completed = vehicles.filter(v => v.delivered >= v.demand - 1e-8).length;
  return { vehicles, trace, horizon, completed, peak, maxQueue, energy: vehicles.reduce((total, v) => total + v.delivered, 0) };
}

export function estimateTrip({ distance, battery, consumption, start, reserve, detour, charger }) {
  const values = [distance, battery, consumption, start, reserve, detour, charger];
  if (values.some(value => !Number.isFinite(value)) || distance <= 0 || battery <= 0 || consumption <= 0 || charger <= 0
    || start < 0 || start > 100 || reserve < 0 || reserve >= 100 || detour < 0) {
    throw new RangeError('Enter positive trip values and percentages in range.');
  }
  const routeEnergy = (distance + detour) * consumption / 100;
  const storedEnergy = battery * start / 100;
  const arrival = (storedEnergy - routeEnergy) / battery * 100;
  const topUp = Math.max(0, routeEnergy + battery * reserve / 100 - storedEnergy);
  return { routeEnergy, arrival, topUp, minutes: topUp / charger * 60, needsMultipleStops: routeEnergy > battery * (100 - reserve) / 100 };
}

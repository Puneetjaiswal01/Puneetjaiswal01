const round = number => Math.round(number * 100) / 100;
const tolerance = 1e-8;

export const scenarios = Object.freeze({
  lunarNight: Object.freeze({
    id: 'lunarNight',
    label: 'Lunar night',
    description: 'A 36-hour pass through local terrain shadow. Solar output falls to zero before the arrays regain light.',
    solar: 54,
    battery: 1080,
    initial: 880,
    hours: 36,
  }),
  dustStorm: Object.freeze({
    id: 'dustStorm',
    label: 'Landing dust',
    description: 'A nearby landing coats the arrays with dust. Generation recovers in stages as the crews clean each bank.',
    solar: 64,
    battery: 960,
    initial: 530,
    hours: 36,
  }),
  arrayOffline: Object.freeze({
    id: 'arrayOffline',
    label: 'Array failure',
    description: 'An inverter drops a solar bank mid-shift. The surviving array supplies reduced power until repairs are complete.',
    solar: 58,
    battery: 840,
    initial: 600,
    hours: 36,
  }),
});

export const systems = Object.freeze([
  Object.freeze({ id: 'life-support', label: 'Life support', kw: 12, critical: true, description: 'Air circulation, oxygen recovery, and CO₂ removal.' }),
  Object.freeze({ id: 'thermal', label: 'Thermal control', kw: 8, critical: true, description: 'Coolant pumps and habitat temperature control.' }),
  Object.freeze({ id: 'comms', label: 'Communications', kw: 3, critical: true, description: 'Crew communications and the orbital uplink.' }),
  Object.freeze({ id: 'science', label: 'Science lab', kw: 9, critical: false, description: 'Laboratory instruments and sample processing.' }),
  Object.freeze({ id: 'greenhouse', label: 'Greenhouse', kw: 7, critical: false, description: 'Crop lighting and irrigation during the simulated shift.' }),
  Object.freeze({ id: 'rovers', label: 'Rover chargers', kw: 11, critical: false, description: 'Charging bays for the surface fleet.' }),
]);

export const defaults = Object.freeze(systems.map(system => system.id));
export const defaultPlan = Object.freeze({ enabled: defaults, reserve: 20, priority: true });
const criticalFirst = Object.freeze([...systems.filter(system => system.critical), ...systems.filter(system => !system.critical)]);
const critical = systems.filter(system => system.critical);

function incidentCurve(id, index) {
  switch (id) {
    case 'lunarNight':
      if (index < 6) return Math.max(0, 1 - index / 6);
      return Math.max(0, (index - 27) / 8);
    case 'dustStorm':
      if (index < 5) return 1;
      if (index < 19) return 0.22;
      if (index < 27) return 0.48;
      return 0.82;
    case 'arrayOffline':
      if (index < 7 || index >= 29) return 1;
      return 0.27;
    default:
      return 1;
  }
}

export function simulate({ scenario = 'lunarNight', enabled = defaultPlan.enabled, reserve = defaultPlan.reserve, priority = defaultPlan.priority } = {}) {
  const mission = typeof scenario === 'string' ? scenarios[scenario] : scenario;
  if (!mission || !Number.isInteger(mission.hours) || mission.hours < 1 || mission.hours > 168 ||
      !Number.isFinite(mission.solar) || mission.solar < 0 || !Number.isFinite(mission.battery) || mission.battery <= 0 ||
      !Number.isFinite(mission.initial) || mission.initial < 0 || mission.initial > mission.battery) {
    throw new RangeError('Choose a valid scenario with a 1–168 hour duration and a battery within capacity.');
  }
  if (!Number.isFinite(reserve) || reserve < 0 || reserve > 100) {
    throw new RangeError('Reserve must be a percentage from 0 to 100.');
  }

  const active = new Set(enabled);
  const order = priority ? criticalFirst : systems;
  const selected = order.filter(system => active.has(system.id));
  const load = selected.reduce((total, system) => total + system.kw, 0);
  const floor = mission.battery * reserve / 100;
  let battery = mission.initial;
  let criticalHours = 0;
  let unserved = 0;
  let peakSolar = 0;
  let usedEnergy = 0;
  let solarEnergy = 0;
  let spilledEnergy = 0;
  let discretionaryEnergy = 0;
  let firstCriticalLossHour = null;
  let lowestBatteryHour = 1;
  let lowestBattery = Infinity;
  const samples = [];

  // One-hour intervals make kW averaged over a sample numerically equal to kWh in that interval.
  for (let index = 0; index < mission.hours; index++) {
    const solar = mission.solar * Math.min(1, incidentCurve(mission.id, index));
    const served = [];
    const shed = [];
    let demandServed = 0;
    let criticalShortfall = false;
    for (const system of selected) {
      const available = priority && !system.critical ? solar + Math.max(0, battery - floor) : solar + battery;
      const deferred = priority && !system.critical && criticalShortfall;
      if (!deferred && demandServed + system.kw <= available + tolerance) {
        served.push(system.id);
        demandServed += system.kw;
        if (!system.critical) discretionaryEnergy += system.kw;
      } else {
        shed.push(system.id);
        if (system.critical) criticalShortfall = true;
      }
    }

    const remaining = battery + solar - demandServed;
    const spill = Math.max(0, remaining - mission.battery);
    battery = Math.max(0, Math.min(mission.battery, remaining));
    if (critical.every(system => served.includes(system.id))) {
      criticalHours++;
    } else {
      firstCriticalLossHour ??= index + 1;
    }
    if (battery < lowestBattery) {
      lowestBattery = battery;
      lowestBatteryHour = index + 1;
    }
    const unmet = load - demandServed;
    const offline = systems.map(system => system.id).filter(id => !served.includes(id));

    unserved += unmet;
    peakSolar = Math.max(peakSolar, solar);
    usedEnergy += demandServed;
    solarEnergy += solar;
    spilledEnergy += spill;
    samples.push({
      hour: index + 1, solar: round(solar), load, battery: round(battery), unserved: unmet,
      offline, served, shed, delivered: demandServed, spilled: round(spill),
    });
  }

  return {
    samples, finalBattery: round(battery), unserved, criticalHours, peakSolar: round(peakSolar),
    solarEnergy: round(solarEnergy), usedEnergy, spilledEnergy: round(spilledEnergy),
    discretionaryEnergy, firstCriticalLossHour, lowestBatteryHour,
  };
}

import { estimateTrip, scenarios, simulate } from './model.mjs';

const id = name => document.getElementById(name);
const depot = id('depot-form');
const trip = id('trip-form');
const numericFields = form => Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, Number(value)]));
const fixed = value => value.toFixed(1);
let runs;
let currentInput;

function tableBody(target, data) {
  target.replaceChildren(...data.map(([label, ...values]) => {
    const row = document.createElement('tr');
    const title = document.createElement('th');
    title.scope = 'row';
    title.textContent = label;
    row.append(title);
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  }));
}

function drawDepot() {
  const run = runs[id('policy').value];
  const time = id('preview-time');
  time.max = run.horizon - 1;
  const minute = Number(time.value);
  const charging = run.vehicles.filter(vehicle => vehicle.start !== null &&
    vehicle.start <= minute && minute < vehicle.end).length;
  Array.from(id('preview-ports').children).forEach((port, index) => {
    port.classList.toggle('occupied', index < charging);
  });
  id('preview-state').textContent = `Minute ${minute} · ${charging} charging · ${run.trace[minute].queued} waiting`;
}

function draw() {
  drawDepot();
  const run = runs[id('policy').value];
  const step = Math.ceil(run.horizon / 24);
  const bins = [];
  for (let minute = 0; minute < run.horizon; minute += step) {
    const samples = run.trace.slice(minute, minute + step);
    bins.push({
      interval: `${minute}–${minute + samples.length} min`,
      usage: samples.reduce((total, row) => total + row.usage, 0) / samples.length,
      queue: Math.max(...samples.map(row => row.queued)),
    });
  }
  const scale = Math.max(runs.fifo.maxQueue, runs.deadline.maxQueue, 1);
  id('chart').replaceChildren(...bins.map(bin => {
    const slot = document.createElement('div');
    slot.className = 'bin';
    const bar = document.createElement('span');
    bar.className = 'load';
    bar.style.height = `${Math.min(100, bin.usage / currentInput.sitePower * 100)}%`;
    const dot = document.createElement('span');
    dot.className = 'queue';
    dot.style.bottom = `${bin.queue / scale * 95}%`;
    dot.hidden = bin.queue === 0;
    slot.append(bar, dot);
    return slot;
  }));
  tableBody(id('chart-data'), bins.map(bin => [bin.interval, fixed(bin.usage), bin.queue]));
  tableBody(id('vehicle-data'), run.vehicles.map(v => [
    `EV ${v.id}`, `${v.arrival} min`, v.start === null ? 'No port available' : `${v.start} min`, `${fixed(v.delivered)} / ${v.demand} kWh`,
  ]));
}

function compare() {
  try {
    currentInput = numericFields(depot);
    runs = { fifo: simulate(currentInput), deadline: simulate({ ...currentInput, policy: 'deadline' }) };
    const results = Object.values(runs);
    const metrics = [
      ['Targets met', result => `${result.completed} / ${currentInput.count}`],
      ['Peak queue', result => result.maxQueue],
      ['Peak load', result => `${fixed(result.peak)} kW`],
      ['Energy delivered', result => `${fixed(result.energy)} kWh`],
    ];
    tableBody(id('comparison'), metrics.map(([label, read]) => [label, ...results.map(read)]));
    id('preview-summary').textContent = `${currentInput.ports} ports · ${currentInput.sitePower} kW site limit`;
    id('preview-ports').replaceChildren(...Array.from({ length: currentInput.ports }, () => document.createElement('span')));
    draw();
    id('depot-status').textContent = 'Simulation updated.';
  } catch (error) {
    id('depot-status').textContent = error.message;
  }
}

const presets = Array.from(document.querySelectorAll('[data-preset]'));
function selectPreset(button) {
  for (const other of presets) other.setAttribute('aria-pressed', String(other === button));
  const selected = scenarios[button.dataset.preset];
  for (const [field, value] of Object.entries(selected)) depot.elements.namedItem(field).value = value;
  id('preview-name').textContent = button.textContent;
  compare();
}
for (const button of presets) button.addEventListener('click', () => selectPreset(button));
depot.addEventListener('input', () => {
  for (const button of presets) button.setAttribute('aria-pressed', 'false');
});
depot.addEventListener('submit', event => {
  event.preventDefault();
  if (!presets.some(button => button.getAttribute('aria-pressed') === 'true')) id('preview-name').textContent = 'Custom scenario';
  compare();
});
id('policy').addEventListener('change', draw);
id('preview-time').addEventListener('input', drawDepot);
selectPreset(presets[0]);

function calculateTrip() {
  try {
    const result = estimateTrip(numericFields(trip));
    const rows = [
      ['Energy required', `${fixed(result.routeEnergy)} kWh`],
      ['Arrival without a stop', result.arrival < 0 ? 'Insufficient energy' : `${fixed(result.arrival)}% charge`],
      ['Additional energy needed', `${fixed(result.topUp)} kWh`],
      ['Ideal charging time', `${Math.ceil(result.minutes)} min`],
    ];
    id('trip-output').replaceChildren(...rows.flatMap(([label, value]) => {
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      return [term, detail];
    }));
    id('trip-status').textContent = result.needsMultipleStops ? 'Route energy exceeds one usable battery charge at the chosen reserve.' :
      result.topUp > 0 ? 'Plan a charging stop to keep the desired reserve.' : 'The starting charge covers the route and reserve.';
  } catch (error) {
    id('trip-output').replaceChildren();
    id('trip-status').textContent = error.message;
  }
}
trip.addEventListener('submit', event => { event.preventDefault(); calculateTrip(); });
calculateTrip();

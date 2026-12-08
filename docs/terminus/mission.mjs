import { defaultPlan, scenarios, simulate, systems } from './model.mjs';

const byId = id => document.getElementById(id);
const put = (id, value) => { byId(id).textContent = value; };
const select = byId('scenario');
const reserve = byId('reserve');
const priority = byId('priority');
const time = byId('mission-time');
const canvas = byId('chart');
const play = byId('play');
const jumpBattery = byId('jump-battery');
const jumpOutage = byId('jump-outage');
const resetReference = byId('reset-reference');
const systemNames = new Map(systems.map(system => [system.id, system.label]));
const criticalSystems = systems.filter(system => system.critical);
const whole = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
const measured = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat('en', { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
const pinnedPlans = new Map();
let mission;
let run;
let referenceRun;
let timer;

for (const scenario of Object.values(scenarios)) {
  const option = document.createElement('option');
  option.value = scenario.id;
  option.textContent = scenario.label;
  select.append(option);
}

for (const system of systems) {
  const row = document.createElement('label');
  row.className = 'system-row';
  row.title = system.description;
  const label = document.createElement('span');
  label.textContent = system.label;
  const detail = document.createElement('small');
  detail.textContent = `${system.kw} kW · ${system.critical ? 'Always requested' : 'Discretionary'}`;
  label.append(detail);
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = defaultPlan.enabled.includes(system.id);
  input.value = system.id;
  input.disabled = system.critical;
  row.append(label, input);
  byId('systems').append(row);
}
const systemControls = Array.from(byId('systems').querySelectorAll('input'));

function hourLabel(hour) {
  return `T+${String(hour).padStart(2, '0')} h`;
}

function updateComparison() {
  const pinned = pinnedPlans.get(mission.id);
  referenceRun = pinned?.run ?? simulate({ scenario: mission });
  const label = pinned?.label ?? `Default plan · ${defaultPlan.reserve}% reserve · all optional systems enabled`;
  put('reference-label', `${mission.label} · ${label}`);
  resetReference.disabled = !pinned;

  const outcomes = [
    ['coverage', 'criticalHours', 'h'],
    ['battery', 'finalBattery', 'kWh'],
    ['optional', 'discretionaryEnergy', 'kWh'],
  ];
  for (const [id, key, unit] of outcomes) {
    const delta = run[key] - referenceRun[key];
    put(`current-${id}`, `${measured.format(run[key])} ${unit}`);
    put(`reference-${id}`, `${measured.format(referenceRun[key])} ${unit}`);
    put(`change-${id}`, `${signed.format(delta)} ${unit}`);
  }
}

function showHour() {
  const sample = run.samples[Number(time.value)];
  const low = criticalSystems.some(system => !sample.served.includes(system.id));
  put('clock', hourLabel(sample.hour));
  time.setAttribute('aria-valuetext', hourLabel(sample.hour));
  put('surface-battery', `${Math.round(100 * sample.battery / mission.battery)}%`);
  put('surface-solar', `${sample.solar} kW`);
  put('surface-load', `${sample.load} kW`);
  put('surface-status', low ? 'Critical power loss' : 'Critical systems online');
  byId('surface-status').dataset.alert = String(low);
  const shed = sample.shed.map(id => systemNames.get(id));
  put('timeline-event', shed.length ? `Power unavailable: ${shed.join(', ')}.` : 'All requested systems have power at this hour.');
  drawChart();
}

function drawChart() {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const dpr = window.devicePixelRatio || 1;
  const width = bounds.width;
  const height = bounds.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  const left = 28;
  const right = width - 46;
  const top = 15;
  const bottom = height - 24;
  const powerMax = Math.max(10, Math.ceil(Math.max(run.peakSolar, ...run.samples.map(sample => sample.load)) / 10) * 10);
  const x = index => left + (right - left) * index / Math.max(run.samples.length - 1, 1);
  const y = (value, maximum) => bottom - (bottom - top) * value / maximum;
  ctx.font = '11px monospace';
  ctx.fillStyle = '#a3b6c6';
  ctx.strokeStyle = '#2c4154';
  for (const fraction of [0, .25, .5, .75, 1]) {
    const row = y(fraction, 1);
    ctx.beginPath();
    ctx.moveTo(left, row);
    ctx.lineTo(right, row);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(whole.format(powerMax * fraction), left - 5, row + 4);
    ctx.textAlign = 'left';
    ctx.fillText(whole.format(mission.battery * fraction), right + 5, row + 4);
  }
  ctx.textAlign = 'left';
  ctx.fillText('T+01 h', left, height - 6);
  ctx.textAlign = 'right';
  ctx.fillText(hourLabel(mission.hours), right, height - 6);
  ctx.beginPath();
  ctx.strokeStyle = '#a3b6c6';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.6;
  referenceRun.samples.forEach((sample, index) => {
    if (index === 0) ctx.moveTo(x(index), y(sample.battery, mission.battery));
    else ctx.lineTo(x(index), y(sample.battery, mission.battery));
  });
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [key, color, maximum] of [
    ['battery', '#b8a8ff', mission.battery],
    ['load', '#ffcc89', powerMax],
    ['solar', '#8eecff', powerMax],
  ]) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    run.samples.forEach((sample, index) => {
      if (index === 0) ctx.moveTo(x(index), y(sample[key], maximum));
      else ctx.lineTo(x(index), y(sample[key], maximum));
    });
    ctx.stroke();
  }
  const now = x(Number(time.value));
  ctx.beginPath();
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = '#f2f6f9';
  ctx.moveTo(now, top);
  ctx.lineTo(now, bottom);
  ctx.stroke();
}

function rebuild() {
  mission = scenarios[select.value];
  run = simulate({
    scenario: mission,
    enabled: systemControls.filter(input => input.checked).map(input => input.value),
    reserve: Number(reserve.value),
    priority: priority.checked,
  });
  put('scenario-description', mission.description);
  put('reserve-display', `${reserve.value}%${priority.checked ? '' : ' · inactive'}`);
  reserve.disabled = !priority.checked;
  jumpBattery.textContent = `Lowest battery · ${hourLabel(run.lowestBatteryHour)}`;
  jumpOutage.disabled = run.firstCriticalLossHour === null;
  jumpOutage.textContent = jumpOutage.disabled ? 'No critical power loss' : `First critical loss · ${hourLabel(run.firstCriticalLossHour)}`;
  time.max = run.samples.length - 1;
  put('timeline-end', `${mission.hours} h`);
  put('coverage', `${run.criticalHours}/${mission.hours} h`);
  put('coverage-detail', 'All critical loads served');
  put('end-battery', `${whole.format(run.finalBattery)} kWh`);
  put('battery-detail', `of ${whole.format(mission.battery)} kWh capacity`);
  put('unserved', `${whole.format(run.unserved)} kWh`);
  put('unserved-detail', 'Requested but not delivered');
  byId('hours').replaceChildren(...run.samples.map(sample => {
    const row = document.createElement('tr');
    const hour = document.createElement('th');
    hour.scope = 'row';
    hour.textContent = hourLabel(sample.hour);
    row.append(hour);
    for (const value of [sample.solar, sample.load, sample.battery, sample.offline.map(id => systemNames.get(id)).join(', ') || 'None']) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  }));
  updateComparison();
  showHour();
}

function pause() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = 'Play timeline';
}

function jumpTo(hour) {
  pause();
  time.value = hour - 1;
  showHour();
}

jumpBattery.addEventListener('click', () => jumpTo(run.lowestBatteryHour));
jumpOutage.addEventListener('click', () => jumpTo(run.firstCriticalLossHour));

byId('pin-plan').addEventListener('click', () => {
  const enabled = systemControls.filter(input => !input.disabled && input.checked).length;
  const protection = priority.checked ? `${reserve.value}% reserve` : 'reserve protection off';
  const label = `Pinned plan · ${protection} · ${enabled} optional systems enabled`;
  pinnedPlans.set(mission.id, { run, label });
  updateComparison();
  drawChart();
});

resetReference.addEventListener('click', () => {
  pinnedPlans.delete(mission.id);
  updateComparison();
  drawChart();
  byId('pin-plan').focus();
});

play.addEventListener('click', () => {
  if (timer) {
    pause();
    return;
  }
  if (time.value === time.max) {
    time.value = time.min;
    showHour();
  }
  play.textContent = 'Pause timeline';
  timer = setInterval(() => {
    if (time.value === time.max) {
      pause();
      return;
    }
    time.stepUp();
    showHour();
  }, 420);
});

byId('reset').addEventListener('click', () => {
  pause();
  select.value = 'lunarNight';
  reserve.value = defaultPlan.reserve;
  priority.checked = defaultPlan.priority;
  time.value = 0;
  pinnedPlans.clear();
  for (const control of systemControls) control.checked = defaultPlan.enabled.includes(control.value);
  rebuild();
});

byId('download').addEventListener('click', () => {
  const csv = [
    'hour,solar_kw,requested_kw,delivered_kw,battery_kwh,unserved_kwh,systems_offline',
    ...run.samples.map(sample => [
      sample.hour, sample.solar, sample.load, sample.delivered, sample.battery, sample.unserved, sample.offline.join('|'),
    ].join(',')),
  ].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const download = document.createElement('a');
  download.href = url;
  download.download = `terminus-${mission.id}-flight-log.csv`;
  download.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

select.addEventListener('change', () => {
  pause();
  time.value = time.min;
  rebuild();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
for (const control of [reserve, priority, ...systemControls]) control.addEventListener('input', rebuild);
time.addEventListener('input', showHour);
rebuild();
new ResizeObserver(drawChart).observe(canvas);

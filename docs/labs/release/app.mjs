import { DEFAULT_POLICY, SCENARIOS, evaluateRelease } from './model.mjs';

const scenario = document.getElementById('scenario');
const form = document.getElementById('policy-form');
const feedback = document.getElementById('policy-feedback');
const checkList = document.getElementById('quality-checks');
const integers = new Intl.NumberFormat('en-IN');
let policy = { ...DEFAULT_POLICY };

function write(id, text) {
  document.getElementById(id).textContent = text;
}

function percentage(value, decimals = 1) {
  return value.toFixed(decimals) + '%';
}

function drawBars(baseline, candidate) {
  const scale = Math.max(baseline, candidate);
  document.getElementById('baseline-bar').style.width = baseline / scale * 100 + '%';
  document.getElementById('candidate-bar').style.width = candidate / scale * 100 + '%';
}

function describeChecks(checks, evidence) {
  const labels = {
    pass: ['Pass', 'success'],
    fail: ['Fail', 'danger'],
    insufficient: ['Awaiting data', 'warning'],
  };

  checkList.replaceChildren(...checks.map(check => {
    const row = document.createElement('li');
    const copy = document.createElement('div');
    const title = document.createElement('strong');
    const detail = document.createElement('span');
    const status = document.createElement('span');
    const [statusText, statusState] = labels[check.state];
    title.textContent = check.label;
    detail.className = 'muted';
    detail.textContent = evidence[check.key];
    status.className = 'status-pill';
    status.dataset.state = statusState;
    status.textContent = statusText;
    copy.append(title, detail);
    row.append(copy, status);
    return row;
  }));
}

function render() {
  const telemetry = SCENARIOS[scenario.value];
  const { startup, crashFree, counts, checks, ready } = evaluateRelease(telemetry, policy);
  const delta = (startup.change > 0 ? '+' : '') + percentage(startup.change);
  const decision = document.getElementById('decision');
  const failures = checks.filter(check => check.state === 'fail').length;
  decision.dataset.state = ready ? 'success' : 'danger';
  decision.textContent = ready ? 'Ready for staged rollout' : 'Hold release';

  let explanation = 'All five checks meet the current policy.';
  if (!ready) {
    explanation = failures === 1 ? 'One check is blocking this candidate.'
      : failures + ' checks are blocking this candidate.';
  }
  write('decision-detail', explanation);
  write('build-ref', 'Build ' + telemetry.build);
  write('startup-value', integers.format(startup.candidateP95) + ' ms');
  write('regression-value', delta + ' vs baseline');
  write('stability-value', percentage(crashFree, 2));
  write('sessions-value', integers.format(telemetry.sessions) + ' sessions observed');
  write('coverage-value', percentage(telemetry.coverage));
  write('coverage-limit', percentage(policy.minCoverage) + ' minimum');
  write('sample-value', integers.format(counts.candidate));
  write('sample-limit', integers.format(policy.minSamples) + ' per build required');
  write('baseline-chart-value', integers.format(startup.baselineP95) + ' ms');
  write('candidate-chart-value', integers.format(startup.candidateP95) + ' ms');

  drawBars(startup.baselineP95, startup.candidateP95);
  describeChecks(checks, {
    samples: counts.baseline + ' baseline and ' + counts.candidate + ' candidate starts. Minimum ' + policy.minSamples + ' each.',
    budget: integers.format(startup.candidateP95) + ' ms observed. Limit ' + integers.format(policy.budget) + ' ms.',
    regression: delta + ' observed. Allowed increase ' + percentage(policy.maxRegression) + '.',
    stability: percentage(crashFree, 2) + ' observed. Minimum ' + percentage(policy.minCrashFree, 2) + '.',
    coverage: percentage(telemetry.coverage) + ' observed. Minimum ' + percentage(policy.minCoverage) + '.',
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const updated = Object.fromEntries(
    Object.keys(DEFAULT_POLICY).map(key => [key, form.elements.namedItem(key).valueAsNumber]),
  );
  try {
    evaluateRelease(SCENARIOS[scenario.value], updated);
    policy = updated;
    render();
    feedback.textContent = 'Build evaluated against the updated policy.';
  } catch (error) {
    feedback.textContent = error.message;
  }
});

document.getElementById('reset-policy').addEventListener('click', () => {
  form.reset();
  policy = { ...DEFAULT_POLICY };
  render();
  feedback.textContent = 'Default thresholds restored.';
});

scenario.addEventListener('change', () => {
  render();
  feedback.textContent = '';
});

render();

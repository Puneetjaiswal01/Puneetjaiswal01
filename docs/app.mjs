import { compareStartup, editServer, expenseTotals, parseMinorUnits, queueEdit, resolveEdit, startSync, syncEdit } from './model.mjs';

const byId = id => document.getElementById(id);
const text = (id, value) => { byId(id).textContent = value; };
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const storageKey = 'puneet-portfolio-expenses-v1';
const categories = ['Food', 'Travel', 'Supplies', 'Other'];
let entries = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) {
    entries = saved.filter(entry => entry && typeof entry.id === 'string' && typeof entry.description === 'string'
      && categories.includes(entry.category) && Number.isSafeInteger(entry.minor) && entry.minor > 0 && entry.minor <= 999999999).slice(0, 500);
  }
} catch {
  text('expense-status', 'Saved expenses are unavailable in this browser.');
}

function persistExpenses(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(entries));
    text('expense-status', message);
  } catch {
    text('expense-status', 'Updated for this session. Browser storage is unavailable.');
  }
  showExpenses();
}

function line(label, value) {
  const row = document.createElement('li');
  const title = document.createElement('span');
  title.textContent = label;
  const amount = document.createElement('strong');
  amount.textContent = value;
  row.append(title, amount);
  return row;
}

function showExpenses() {
  const summary = expenseTotals(entries);
  text('expense-total', currency.format(summary.total / 100));
  byId('expense-summary').replaceChildren(...Array.from(summary.categories, ([name, total]) => line(name, currency.format(total / 100))));
  byId('expense-list').replaceChildren(...entries.map(entry => {
    const row = line(entry.description, currency.format(entry.minor / 100));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${entry.description}`);
    remove.addEventListener('click', () => {
      entries = entries.filter(item => item.id !== entry.id);
      persistExpenses('Expense removed.');
      byId('expense-form').elements.description.focus();
    });
    row.append(remove);
    return row;
  }));
}

byId('expense-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  try {
    const description = values.get('description').trim();
    if (!description) throw new Error('Enter an expense description.');
    if (entries.length >= 500) throw new Error('Remove an old expense before adding another.');
    entries = [{ id: crypto.randomUUID(), description, category: values.get('category'), minor: parseMinorUnits(values.get('amount')) }, ...entries];
    persistExpenses('Expense added.');
    form.reset();
    form.elements.description.focus();
  } catch (error) {
    text('expense-status', error.message);
  }
});
showExpenses();

let syncState = startSync();

function showSync(message = '') {
  text('server-note', `${syncState.note} (v${syncState.revision})`);
  text('pending-note', syncState.pending ? `${syncState.pending.note} (based on v${syncState.pending.base})` : 'None');
  text('sync-status', message);
  byId('resolve').hidden = !syncState.conflict;
  byId('sync-now').disabled = syncState.conflict;
}

byId('sync-form').addEventListener('submit', event => {
  event.preventDefault();
  const note = byId('local-note').value.trim();
  if (!note) {
    text('sync-status', 'Enter a local note first.');
    return;
  }
  syncState = queueEdit(syncState, note);
  showSync(syncState.conflict ? 'Pending edit updated. Choose how to resolve the conflict.' : 'Local edit queued.');
});
byId('remote-edit').addEventListener('click', () => {
  syncState = editServer(syncState);
  showSync('The server now has a newer revision.');
});
byId('sync-now').addEventListener('click', () => {
  if (!syncState.pending) {
    showSync('No local changes to sync.');
    return;
  }
  syncState = syncEdit(syncState);
  showSync(syncState.conflict ? 'Conflict: the server changed after the local edit.' : 'The local edit was saved on the server.');
});
byId('keep-local').addEventListener('click', () => {
  syncState = resolveEdit(syncState, true);
  showSync('Applied the local note as a new server revision.');
  byId('sync-now').focus();
});
byId('keep-server').addEventListener('click', () => {
  syncState = resolveEdit(syncState, false);
  showSync('Kept the server note and discarded the queued edit.');
  byId('sync-now').focus();
});
byId('reset-sync').addEventListener('click', () => {
  syncState = startSync();
  byId('sync-form').reset();
  showSync('Scenario reset.');
});
showSync();

function showBenchmark(form) {
  const values = new FormData(form);
  try {
    const result = compareStartup(values.get('baseline'), values.get('candidate'), Number(values.get('budget')), Number(values.get('regression')));
    text('baseline-p95', `${result.baselineP95} ms`);
    text('candidate-p95', `${result.candidateP95} ms`);
    text('benchmark-change', `${result.change > 0 ? '+' : ''}${result.change.toFixed(1)}%`);
    const failures = [];
    if (!result.withinBudget) failures.push('p95 exceeds the budget');
    if (!result.withinRegression) failures.push('regression exceeds the limit');
    text('benchmark-status', failures.length ? `Fail · ${failures.join('; ')}.` : 'Pass · Candidate is within both limits.');
  } catch (error) {
    for (const id of ['baseline-p95', 'candidate-p95', 'benchmark-change']) text(id, '–');
    text('benchmark-status', error.message);
  }
}
const benchmarkForm = byId('benchmark-form');
benchmarkForm.addEventListener('submit', event => {
  event.preventDefault();
  showBenchmark(event.currentTarget);
});
showBenchmark(benchmarkForm);

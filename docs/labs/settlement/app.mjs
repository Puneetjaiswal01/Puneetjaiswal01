import { batchCsv, compareBatch, scenarios, statuses, summarize } from './model.mjs';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const money = paise => paise === null ? '—' : currency.format(paise / 100);
const signedMoney = paise => paise > 0 ? '+' + money(paise) : money(paise);
const byId = id => document.getElementById(id);
const batch = byId('batch-select');
const filter = byId('row-filter');
const tableBody = byId('reconciliation-rows');
let currentRows = [];
let selectedId;

function element(tag, text, className) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function putText(id, text) {
  byId(id).textContent = text;
}

function labelAmount(label, amount) {
  const line = element('div');
  line.append(element('dt', label), element('dd', amount));
  return line;
}

function inspect(row) {
  byId('detail-amounts').replaceChildren();
  byId('detail-lines').replaceChildren();
  if (!row) {
    putText('detail-reference', '');
    putText('detail-explanation', 'Select a record to compare the ledger and processor entries.');
    return;
  }

  const status = statuses[row.status];
  putText('detail-reference', row.id + ' · ' + status.label);
  putText('detail-explanation', status.explanation);
  const amounts = byId('detail-amounts');
  if (row.record) {
    amounts.append(
      labelAmount('Captured', money(row.record.gross)),
      labelAmount('Ledger fee', money(row.record.fee)),
      labelAmount('Ledger refund', money(row.record.refund)),
    );
  }
  amounts.append(
    labelAmount('Expected net', money(row.expected)),
    labelAmount('Reported net', money(row.reported)),
    labelAmount('Variance', signedMoney(row.variance)),
  );

  const lines = byId('detail-lines');
  lines.append(element('h3', 'Processor entries'));
  if (!row.entries.length) {
    lines.append(element('p', 'No entry in this batch.', 'muted'));
    return;
  }
  const list = element('ul');
  for (const entry of row.entries) {
    const item = element('li');
    const label = element('span', entry.id, 'mono');
    const amount = element('strong', money(entry.net));
    const detail = element('span', 'Fee ' + money(entry.fee) + ' · Refund ' + money(entry.refund), 'muted entry-note');
    item.append(label, amount, detail);
    list.append(item);
  }
  lines.append(list);
}

function selectRow(row) {
  selectedId = row.id;
  for (const button of tableBody.querySelectorAll('[data-payment]')) {
    button.setAttribute('aria-pressed', String(button.dataset.payment === selectedId));
  }
  inspect(row);
}

function renderTable() {
  const rows = currentRows.filter(row => (
    filter.value === 'all' || (filter.value === 'matched' ? row.status === 'matched' : row.status !== 'matched')
  ));
  const selected = rows.find(row => row.id === selectedId)
    ?? rows.find(row => row.status !== 'matched')
    ?? rows[0];
  selectedId = selected?.id;
  putText('record-count', 'Showing ' + rows.length + ' of ' + currentRows.length + ' payment records');
  byId('empty-records').hidden = rows.length > 0;
  tableBody.replaceChildren(...rows.map(row => {
    const line = element('tr');
    const payment = element('td');
    const button = element('button', row.id, 'record-link mono');
    button.type = 'button';
    button.dataset.payment = row.id;
    button.setAttribute('aria-controls', 'record-detail');
    button.setAttribute('aria-pressed', String(row.id === selectedId));
    button.addEventListener('click', () => {
      selectRow(row);
      byId('record-detail').scrollIntoView({ block: 'nearest' });
    });
    const recordType = element('span', row.record?.type ?? 'Processor only', 'muted payment-type');
    payment.append(button, recordType);
    const status = statuses[row.status];
    const pill = element('span', status.label, 'status-pill');
    pill.dataset.state = status.state;
    const statusCell = element('td');
    statusCell.append(pill);
    line.append(
      payment,
      element('td', money(row.expected), 'amount'),
      element('td', money(row.reported), 'amount'),
      element('td', signedMoney(row.variance), row.variance === 0 ? 'amount' : 'amount variance'),
      statusCell,
    );
    return line;
  }));
  inspect(selected);
}

function renderBatch() {
  const scenario = scenarios[batch.value];
  currentRows = compareBatch(scenario);
  selectedId = undefined;
  const totals = summarize(currentRows);
  putText('batch-reference', scenario.reference + ' · INR · Sample data');
  putText('batch-note', scenario.note);
  putText('expected-net', money(totals.expected));
  putText('reported-net', money(totals.reported));
  putText('net-variance', signedMoney(totals.variance));
  putText('exception-count', totals.exceptions + ' of ' + currentRows.length);
  const status = byId('batch-status');
  status.textContent = totals.exceptions ? 'Review required' : 'Reconciled';
  status.dataset.state = totals.exceptions ? 'warning' : 'success';
  renderTable();
}

batch.addEventListener('change', renderBatch);
filter.addEventListener('change', renderTable);
byId('export-report').addEventListener('click', () => {
  const reference = scenarios[batch.value].reference;
  const blob = new Blob([batchCsv(reference, currentRows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = reference.toLowerCase() + '-reconciliation.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

renderBatch();

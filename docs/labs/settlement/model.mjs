export const statuses = {
  matched: { label: 'Matched', state: 'success', explanation: 'One processor entry matches the expected net for this payment.' },
  variance: { label: 'Amount mismatch', state: 'warning', explanation: 'The processor booked a different net amount. Compare the ledger fee and refund with the amounts reported by the processor.' },
  missing: { label: 'Missing settlement', state: 'danger', explanation: 'The ledger contains this payment, but the processor did not include it in this batch. Check whether it arrived in a later payout.' },
  duplicate: { label: 'Duplicate settlement', state: 'danger', explanation: 'Multiple processor entries reference the same payment. All entries are included in the reported net so the extra payout remains visible.' },
  orphan: { label: 'Unmatched processor entry', state: 'warning', explanation: 'The processor reported this payment, but the internal ledger has no matching ID. Check the source reference before making a correction.' },
};

const ledger = [
  { id: 'TXN-1001', type: 'Capture', gross: 125000, fee: 1750, refund: 0 },
  { id: 'TXN-1002', type: 'Capture', gross: 84500, fee: 1183, refund: 0 },
  { id: 'TXN-1003', type: 'Capture', gross: 219900, fee: 3079, refund: 0 },
  { id: 'TXN-1004', type: 'Partial refund', gross: 63900, fee: 895, refund: 15000 },
  { id: 'TXN-1005', type: 'Capture', gross: 152500, fee: 2135, refund: 0 },
  { id: 'TXN-1006', type: 'Capture', gross: 187500, fee: 2625, refund: 0 },
];

function ledgerNet(record) {
  return record.gross - record.fee - record.refund;
}

const balanced = ledger.map((record, index) => ({
  id: 'SET-' + (2041 + index),
  paymentId: record.id,
  fee: record.fee,
  refund: record.refund,
  net: ledgerNet(record),
}));

export const scenarios = {
  exceptions: {
    reference: 'BATCH-2412-A',
    note: 'Investigate a fee mismatch, a missing payout, a duplicate, and an unknown payment.',
    processor: balanced
      .filter(row => row.paymentId !== 'TXN-1003')
      .map(row => row.paymentId === 'TXN-1002' ? { ...row, fee: row.fee + 275, net: row.net - 275 } : row)
      .concat([
        { ...balanced[4], id: 'SET-2047' },
        { id: 'SET-2048', paymentId: 'TXN-1007', fee: 600, refund: 0, net: 45900 },
      ]),
  },
  offsets: {
    reference: 'BATCH-2412-B',
    note: 'Two differences cancel in the batch total. Inspect both rows before clearing the batch.',
    processor: balanced.map(row => {
      if (row.paymentId === 'TXN-1002') return { ...row, fee: row.fee + 1250, net: row.net - 1250 };
      if (row.paymentId === 'TXN-1004') return { ...row, refund: row.refund - 1250, net: row.net + 1250 };
      return row;
    }),
  },
  clean: {
    reference: 'BATCH-2412-C',
    note: 'Every ledger payment has one matching processor entry, including the partial refund.',
    processor: balanced,
  },
};

export function compareBatch(scenario) {
  const payments = new Map(ledger.map(record => [record.id, { record, entries: [] }]));
  for (const entry of scenario.processor) {
    if (!payments.has(entry.paymentId)) payments.set(entry.paymentId, { record: null, entries: [] });
    payments.get(entry.paymentId).entries.push(entry);
  }

  return Array.from(payments, ([id, { record, entries }]) => {
    const expected = record && ledgerNet(record);
    const reported = entries.length ? entries.reduce((total, line) => total + line.net, 0) : null;
    const variance = (reported ?? 0) - (expected ?? 0);
    let status = 'matched';
    if (!record) status = 'orphan';
    else if (!entries.length) status = 'missing';
    else if (entries.length > 1) status = 'duplicate';
    else if (variance !== 0) status = 'variance';

    return { id, record, entries, expected, reported, variance, status };
  });
}

export function summarize(rows) {
  const totals = { expected: 0, reported: 0, exceptions: 0 };
  for (const row of rows) {
    totals.expected += row.expected ?? 0;
    totals.reported += row.reported ?? 0;
    if (row.status !== 'matched') totals.exceptions++;
  }
  return { ...totals, variance: totals.reported - totals.expected };
}

export function batchCsv(reference, rows) {
  // The report contains only known fixture identifiers, fixed statuses, and numeric amounts.
  const header = 'batch_id,payment_id,currency,expected_paise,reported_paise,variance_paise,status,processor_entry_ids';
  const lines = rows.map(row => [
    reference, row.id, 'INR', row.expected ?? '', row.reported ?? '', row.variance, row.status,
    row.entries.map(entry => entry.id).join('|'),
  ].join(','));
  return [header, ...lines].join('\r\n') + '\r\n';
}

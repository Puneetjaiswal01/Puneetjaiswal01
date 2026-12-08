import assert from 'node:assert/strict';
import test from 'node:test';
import { createLab, createScenario, queueDraft, resolveConflict, setConnection, sync } from './model.mjs';

function openConflict() {
  const lab = createScenario();
  setConnection(lab, 'phone', true);
  sync(lab, 'phone');
  return lab;
}

test('an offline draft survives a remote edit and can be published explicitly', () => {
  const lab = createScenario();
  assert.match(sync(lab, 'phone'), /Reconnect/);
  assert.equal(lab.devices.phone.pending.base, 1);
  setConnection(lab, 'phone', true);
  sync(lab, 'phone');
  assert.equal(lab.devices.phone.conflict.revision, 2);
  assert.equal(lab.server.text, 'Pickup at the south entrance');
  resolveConflict(lab, 'phone', 'local');
  assert.deepEqual(lab.server, { text: 'Pickup at the north entrance', revision: 3 });
  assert.equal(lab.devices.phone.pending, null);
});

test('keeping the server copy clears the client outbox without a write', () => {
  const lab = openConflict();
  resolveConflict(lab, 'phone', 'server');
  assert.equal(lab.server.revision, 2);
  assert.deepEqual(lab.devices.phone.snapshot, lab.server);
  assert.equal(lab.devices.phone.pending, null);
});

test('retrying a committed write after a lost acknowledgement is idempotent', () => {
  const lab = createLab();
  queueDraft(lab, 'phone', 'Side entrance');
  sync(lab, 'phone', { dropAck: true });
  assert.equal(lab.server.revision, 2);
  assert.equal(lab.devices.phone.awaitingAck, true);
  assert.match(sync(lab, 'phone'), /No second write/);
  assert.equal(lab.server.revision, 2);
  assert.equal(lab.devices.phone.pending, null);
});

test('a second remote edit during review requires a fresh decision', () => {
  const lab = openConflict();
  queueDraft(lab, 'tablet', 'Entrance near the lift');
  sync(lab, 'tablet');
  assert.match(resolveConflict(lab, 'phone', 'local'), /updated copies/);
  assert.equal(lab.server.revision, 3);
  assert.equal(lab.devices.phone.conflict.revision, 3);
  resolveConflict(lab, 'phone', 'local');
  assert.equal(lab.server.revision, 4);
});

const deviceNames = {
  phone: 'Phone',
  tablet: 'Tablet',
};

export function createLab() {
  const initial = Object.freeze({ text: 'Pickup at the station entrance', revision: 1 });
  const createDevice = () => ({
    connected: true,
    snapshot: initial,
    pending: null,
    conflict: null,
    awaitingAck: false,
  });
  const lab = {
    server: initial,
    devices: { phone: createDevice(), tablet: createDevice() },
    accepted: new Map(),
    sequence: 0,
    events: [],
  };
  record(lab, 'Server', 'Opened document at r1.');
  return lab;
}

export function createScenario() {
  const lab = createLab();
  setConnection(lab, 'phone', false);
  queueDraft(lab, 'phone', 'Pickup at the north entrance');
  queueDraft(lab, 'tablet', 'Pickup at the south entrance');
  sync(lab, 'tablet');
  return lab;
}

function record(lab, actor, detail, state = 'neutral') {
  lab.events.push({ actor, detail, state });
  // Keep the demonstration responsive during repeated exploration.
  if (lab.events.length > 40) lab.events.shift();
}

export function setConnection(lab, id, connected) {
  const device = lab.devices[id];
  if (device.connected === connected) return;
  device.connected = connected;
  record(lab, deviceNames[id], connected ? 'Reconnected. Ready to sync.' : 'Disconnected. Drafts stay on this device.');
}

export function queueDraft(lab, id, value) {
  const device = lab.devices[id];
  const draft = value.trim();
  if (device.awaitingAck || device.conflict) return 'Resolve or retry the existing write first.';
  if (!draft || draft.length > 140) return 'Enter a note between 1 and 140 characters.';
  const base = device.pending?.base ?? device.snapshot.revision;
  device.pending = { id: `op-${++lab.sequence}`, text: draft, base };
  record(lab, deviceNames[id], `Queued ${device.pending.id} against r${base}.`);
  return 'Queued draft on ' + deviceNames[id] + '.';
}

function acknowledge(lab, id, detail) {
  const device = lab.devices[id];
  device.snapshot = lab.server;
  device.pending = null;
  device.awaitingAck = false;
  device.conflict = null;
  record(lab, deviceNames[id], detail, 'success');
  return detail;
}

function commitDraft(lab, id, dropAck) {
  const device = lab.devices[id];
  const operation = device.pending;
  const revision = lab.server.revision + 1;
  lab.server = Object.freeze({ text: operation.text, revision });
  lab.accepted.set(operation.id, revision);
  if (dropAck) {
    device.awaitingAck = true;
    const detail = `Server committed ${operation.id} at r${revision}; acknowledgement lost. Retry sync to confirm.`;
    record(lab, deviceNames[id], detail, 'warning');
    return detail;
  }
  return acknowledge(lab, id, `Committed ${operation.id} at r${revision}.`);
}

function markConflict(lab, id) {
  const device = lab.devices[id];
  device.conflict = lab.server;
  const detail = `Draft based on r${device.pending.base}; server is at r${lab.server.revision}. Review both copies.`;
  record(lab, deviceNames[id], detail, 'warning');
  return detail;
}

export function sync(lab, id, { dropAck = false } = {}) {
  const device = lab.devices[id];
  if (!device.connected) return 'Reconnect ' + deviceNames[id] + ' before syncing.';
  if (device.conflict) return 'Review both copies and choose a resolution.';
  if (!device.pending) return acknowledge(lab, id, `Read server revision r${lab.server.revision}.`);

  const acceptedAt = lab.accepted.get(device.pending.id);
  if (acceptedAt !== undefined) {
    return acknowledge(lab, id, `Replay of ${device.pending.id} confirmed at r${acceptedAt}. No second write.`);
  }
  if (device.pending.base !== lab.server.revision) return markConflict(lab, id);
  return commitDraft(lab, id, dropAck);
}

export function resolveConflict(lab, id, choice) {
  const device = lab.devices[id];
  if (!device.connected) return 'Reconnect ' + deviceNames[id] + ' before resolving.';
  if (!device.conflict) return 'There is no conflict to resolve.';
  // Resolve only against the revision the user actually reviewed.
  if (device.conflict.revision !== lab.server.revision) {
    markConflict(lab, id);
    return 'The server changed while you were reviewing. Compare the updated copies before resolving.';
  }
  if (choice === 'server') return acknowledge(lab, id, `Kept server r${lab.server.revision} and cleared the draft.`);
  if (choice !== 'local') return 'Choose a copy to keep.';

  device.pending = { id: `op-${++lab.sequence}`, text: device.pending.text, base: lab.server.revision };
  return commitDraft(lab, id, false);
}

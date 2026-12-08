import { createLab, createScenario, queueDraft, resolveConflict, setConnection, sync } from './model.mjs';

const byId = id => document.getElementById(id);
const panels = [...document.querySelectorAll('[data-device]')];
let lab = createScenario();

function element(card, part) {
  return card.querySelector(`[data-part="${part}"]`);
}

function displayDevice(card, fillInput) {
  const device = lab.devices[card.dataset.device];
  const status = element(card, 'connection-status');
  status.textContent = device.connected ? 'Online' : 'Offline';
  status.dataset.state = device.connected ? 'success' : 'neutral';
  element(card, 'connection').checked = device.connected;
  element(card, 'snapshot').textContent = `r${device.snapshot.revision} · ${device.snapshot.text}`;

  const pending = element(card, 'pending');
  pending.textContent = 'Empty';
  if (device.pending) {
    const operation = device.pending;
    const state = device.awaitingAck ? ' · Awaiting acknowledgement' : '';
    pending.textContent = `${operation.id} from r${operation.base} · ${operation.text}${state}`;
  }

  const draft = element(card, 'draft');
  if (fillInput) draft.value = (device.pending ?? device.snapshot).text;
  const locked = device.awaitingAck || Boolean(device.conflict);
  draft.readOnly = locked;
  element(card, 'queue').disabled = locked;
  element(card, 'sync').disabled = !device.connected || Boolean(device.conflict);
  element(card, 'drop-ack').disabled = !device.connected || locked;

  element(card, 'conflict').hidden = !device.conflict;
  if (device.conflict) {
    element(card, 'server-label').textContent = `Server copy · r${device.conflict.revision}`;
    element(card, 'server-copy').textContent = device.conflict.text;
    element(card, 'draft-label').textContent = `Queued draft · based on r${device.pending.base}`;
    element(card, 'draft-copy').textContent = device.pending.text;
    element(card, 'keep-server').disabled = !device.connected;
    element(card, 'keep-local').disabled = !device.connected;
  }
}

function displayEvents() {
  byId('events').replaceChildren(...lab.events.slice().reverse().map(event => {
    const item = document.createElement('li');
    const actor = document.createElement('strong');
    const detail = document.createElement('span');
    item.dataset.state = event.state;
    actor.textContent = event.actor;
    detail.textContent = event.detail;
    item.append(actor, detail);
    return item;
  }));
}

function render(announcement, { refresh = null, replace = false } = {}) {
  const devices = Object.values(lab.devices);
  byId('revision-count').textContent = `r${lab.server.revision}`;
  byId('pending-count').textContent = devices.filter(device => device.pending).length;
  byId('conflict-count').textContent = devices.filter(device => device.conflict).length;
  byId('server-revision').textContent = `r${lab.server.revision}`;
  byId('server-note').textContent = lab.server.text;
  for (const card of panels) {
    if (replace) element(card, 'drop-ack').checked = false;
    displayDevice(card, replace || card.dataset.device === refresh);
  }
  displayEvents();
  byId('feedback').textContent = announcement;
}

for (const card of panels) {
  const id = card.dataset.device;
  const connection = element(card, 'connection');
  connection.addEventListener('change', () => {
    setConnection(lab, id, connection.checked);
    render(connection.checked ? 'Device reconnected. Select Sync to exchange revisions.' : 'Device disconnected. You can still queue a draft.');
  });

  card.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    render(queueDraft(lab, id, element(card, 'draft').value));
  });
  const dropAck = element(card, 'drop-ack');
  element(card, 'sync').addEventListener('click', () => {
    const device = lab.devices[id];
    const input = element(card, 'draft');
    if (input.value.trim() !== (device.pending ?? device.snapshot).text) {
      render('Queue your changes before syncing.');
      return;
    }
    const currentRevision = lab.server.revision;
    const message = sync(lab, id, { dropAck: dropAck.checked });
    if (lab.server.revision !== currentRevision) dropAck.checked = false;
    render(message, { refresh: id });
  });

  for (const choice of ['server', 'local']) {
    element(card, `keep-${choice}`).addEventListener('click', () => {
      render(resolveConflict(lab, id, choice), { refresh: id });
      if (!lab.devices[id].conflict) element(card, 'sync').focus();
    });
  }
}

byId('load-scenario').addEventListener('click', () => {
  lab = createScenario();
  render('Practice scenario loaded. Reconnect the phone to get started.', { replace: true });
});

byId('reset-lab').addEventListener('click', () => {
  lab = createLab();
  render('Both devices are online at the same revision.', { replace: true });
});

render('Reconnect the phone, then select Sync phone.', { replace: true });

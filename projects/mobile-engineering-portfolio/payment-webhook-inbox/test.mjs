import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Inbox, sign} from './inbox.ts';
const secret = 'test-only', time = 1000;
const body = JSON.stringify({id:'one', type:'settled'});
test('process once and reject signed ID collisions', () => {
  const inbox = new Inbox(secret, () => time); let calls = 0;
  const handle = () => calls++;
  assert.equal(inbox.receive(body,time,sign(body,time,secret),handle), 'processed');
  assert.equal(inbox.receive(body,time,sign(body,time,secret),handle), 'duplicate');
  assert.equal(calls,1);
  const other = JSON.stringify({id:'one',type:'refunded'});
  assert.throws(() => inbox.receive(other,time,sign(other,time,secret),handle), /collision/);
});
test('reject forged and stale messages', () => {
  const inbox = new Inbox(secret, () => time);
  assert.throws(() => inbox.receive(body,time,'0'.repeat(64),()=>{}), /signature/);
  assert.throws(() => inbox.receive(body,0,sign(body,0,secret),()=>{}), /timestamp/);
});
test('handler failure can retry', () => {
  const inbox = new Inbox(secret, () => time);
  assert.throws(() => inbox.receive(body,time,sign(body,time,secret),()=>{throw Error('down')}));
  assert.equal(inbox.receive(body,time,sign(body,time,secret),()=>{}), 'processed');
});

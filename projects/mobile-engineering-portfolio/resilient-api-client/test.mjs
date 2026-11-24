import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ApiClient} from './client.ts';
test('GET recovers with exponential delays', async () => {
  let calls=0; const delays=[];
  const client=new ApiClient(async()=>new Response('',{status:++calls<3?503:200}),async ms=>{delays.push(ms)});
  assert.equal((await client.request('https://example.invalid')).status,200);
  assert.deepEqual(delays,[100,200]);
});
test('POST is never replayed and 400 is not retried', async () => {
  let calls=0;
  const client=new ApiClient(async()=>{calls++; return new Response('',{status:503})});
  assert.equal((await client.request('https://example.invalid',{method:'POST'})).status,503);
  assert.equal(calls,1);
  const bad=new ApiClient(async()=>{calls++;return new Response('',{status:400})});
  await bad.request('https://example.invalid'); assert.equal(calls,2);
});
test('transport failure is bounded; cancelled calls do not start',async()=>{
  let calls=0; const client=new ApiClient(async()=>{calls++;throw Error('offline')},async()=>{});
  await assert.rejects(client.request('https://example.invalid'), /offline/);assert.equal(calls,3);
  const controller=new AbortController();controller.abort();
  await assert.rejects(client.request('https://example.invalid',{signal:controller.signal}));assert.equal(calls,3);
});

import {Inbox, sign} from './inbox.ts';
const body = JSON.stringify({id: 'evt-demo', type: 'payment.settled'});
const timestamp = 1000, secret = 'synthetic-demo-secret';
const inbox = new Inbox(secret, () => timestamp);
console.log(inbox.receive(body, timestamp, sign(body, timestamp, secret), console.log));
console.log(inbox.receive(body, timestamp, sign(body, timestamp, secret), console.log));

import { createHmac, timingSafeEqual } from 'node:crypto';

export function sign(body: string, timestamp: number, secret: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

export class Inbox {
  private processed = new Map<string, string>();
  private secret: string;
  private now: () => number;
  constructor(secret: string, now: () => number = () => Date.now() / 1000) {
    this.secret = secret; this.now = now;
    if (!secret) throw new Error('Secret required');
  }
  receive(body: string, timestamp: number, signature: string, handler: (event: {id: string; type: string}) => void): string {
    if (!Number.isInteger(timestamp) || Math.abs(this.now() - timestamp) > 300) throw new Error('Stale timestamp');
    if (!/^[a-f0-9]{64}$/.test(signature)) throw new Error('Invalid signature');
    if (!timingSafeEqual(Buffer.from(sign(body, timestamp, this.secret), 'hex'), Buffer.from(signature, 'hex'))) throw new Error('Invalid signature');
    const event = JSON.parse(body);
    if (!event || typeof event.id !== 'string' || !event.id || typeof event.type !== 'string' || !event.type) throw new Error('Invalid event');
    if (this.processed.has(event.id)) {
      if (this.processed.get(event.id) !== body) throw new Error('Event ID collision');
      return 'duplicate';
    }
    handler(event);
    this.processed.set(event.id, body);
    return 'processed';
  }
}

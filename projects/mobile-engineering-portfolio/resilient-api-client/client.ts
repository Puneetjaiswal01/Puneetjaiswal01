export type Options = {attempts?: number; timeoutMs?: number; baseDelayMs?: number};
export class ApiClient {
  private transport: typeof fetch;
  private sleep: (ms: number) => Promise<void>;
  constructor(transport: typeof fetch = fetch, sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))) {
    this.transport = transport; this.sleep = sleep;
  }
  async request(url: string, init: RequestInit = {}, options: Options = {}): Promise<Response> {
    const {attempts = 3, timeoutMs = 2000, baseDelayMs = 100} = options;
    if (!Number.isInteger(attempts) || attempts < 1 || attempts > 10 || !Number.isFinite(timeoutMs) || timeoutMs <= 0 || !Number.isFinite(baseDelayMs) || baseDelayMs < 0) throw new Error('Invalid retry options');
    const limit = (init.method ?? 'GET').toUpperCase() === 'GET' ? attempts : 1;
    for (let attempt = 0; attempt < limit; attempt++) {
      init.signal?.throwIfAborted();
      const timeout = AbortSignal.timeout(Math.ceil(timeoutMs));
      const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
      let response: Response;
      try { response = await this.transport(url, {...init, signal}); }
      catch (error) {
        if (init.signal?.aborted || attempt === limit - 1) throw error;
        await this.sleep(baseDelayMs * 2 ** attempt); continue;
      }
      if (![408, 429, 500, 502, 503, 504].includes(response.status) || attempt === limit - 1) return response;
      await response.body?.cancel();
      await this.sleep(baseDelayMs * 2 ** attempt);
    }
    throw new Error('Unreachable');
  }
}

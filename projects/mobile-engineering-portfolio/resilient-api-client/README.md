# Resilient API Client

A typed fetch client with per-attempt timeouts, bounded exponential backoff, injected transport, and retries restricted to idempotent GET requests.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Node.js 24+.

```sh
cd resilient-api-client
node --test test.mjs
node demo.mjs
```

## Design

Transport and sleep are injected so timeout and retry behavior can be tested without a network. GET retries only transient HTTP statuses and transport errors. POST requests make one attempt to avoid duplicate financial operations.

## Limitations and next steps

No OAuth implementation, streaming, or Retry-After support. Timeout covers fetch through response headers; callers should separately bound body processing. Add an overall deadline and observability for production.

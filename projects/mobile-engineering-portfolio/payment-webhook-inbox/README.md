# Payment Webhook Inbox

Verify HMAC-signed payment webhook payloads, enforce timestamp freshness, and deduplicate events before delivery to a handler.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Node.js 24+.

```sh
cd payment-webhook-inbox
node --test test.mjs
node demo.mjs
```

## Design

Signatures cover the raw body prefixed with its timestamp. Constant-time comparison verifies fixed-length SHA-256 signatures. Event IDs are marked only after synchronous handling succeeds, allowing failed events to retry.

## Limitations and next steps

In-memory, single-process inbox with synchronous handlers. No HTTP endpoint or real payment integration. Use a transactional persistent inbox/outbox and secret rotation for production; never place live secrets in fixtures.

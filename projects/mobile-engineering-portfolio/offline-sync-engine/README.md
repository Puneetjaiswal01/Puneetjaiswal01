# Offline Sync Engine

Persist an offline outbox in SQLite and replay edits against a versioned server with conflict detection and idempotent operation IDs.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Python 3.12+.

```sh
cd offline-sync-engine
python3 app.py
python3 -m unittest -v
```

## Design

SQLite transactions persist pending operations. The demo server checks operation IDs before optimistic versions, so a lost acknowledgement can be retried safely. Conflicting operations stay pending for an explicit user resolution.

## Limitations and next steps

The server is in memory and the example is single-client. Add durable server storage, authentication, tombstones, backoff, and an explicit conflict-resolution UI for production.

# Kotlin Card Controls

A pure Kotlin card-control state machine with explicit transitions, optimistic revision checks, and idempotent request IDs.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: JDK 17+ and Gradle 8.10+ (Kotlin JVM).

```sh
cd kotlin-card-controls
gradle run
gradle test
```

## Design

Commands are checked against a revision before changing state. Successful request IDs retain their original result so retried commands do not repeat a transition. Closed cards are terminal. A synchronized controller serializes concurrent calls within one process.

## Limitations and next steps

Simulation only: no card numbers, bank APIs, authorization, persistence, or compliance certification. Idempotency history is unbounded. Use server-side authorization, a durable event store, and a bounded retention policy for a real product.

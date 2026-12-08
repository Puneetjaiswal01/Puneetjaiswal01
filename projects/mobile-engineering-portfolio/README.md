# Mobile Engineering Portfolio

Ten original, focused projects covering native mobile domain design, offline systems, payments, API resilience, and release engineering. Part of Puneet Jaiswal’s personal engineering portfolio. The demos use synthetic data and are independent of employer work.

| Project | Stack | Focus |
|---|---|---|
| [Settlement Reconciler](./settlement-reconciler) | Python 3.12+ | Compare payment ledger and settlement CSVs using exact integer minor units. Detect missing records, mismatched amounts, and duplicate references without silently overwriting them. |
| [Offline Sync Engine](./offline-sync-engine) | Python 3.12+ | Persist an offline outbox in SQLite and replay edits against a versioned server with conflict detection and idempotent operation IDs. |
| [Ride Match Service](./ride-match-service) | Python 3.12+ | Rank available drivers by great-circle distance with geographic validation, capacity filters, and deterministic tie breaking. |
| [Mobile Release Gate](./mobile-release-gate) | Python 3.12+ | Evaluate synthetic mobile release telemetry against versioned quality thresholds and generate a machine-readable go/no-go report. |
| [Payment Webhook Inbox](./payment-webhook-inbox) | Node.js 24+ | Verify HMAC-signed payment webhook payloads, enforce timestamp freshness, and deduplicate events before delivery to a handler. |
| [Resilient API Client](./resilient-api-client) | Node.js 24+ | A typed fetch client with per-attempt timeouts, bounded exponential backoff, injected transport, and retries restricted to idempotent GET requests. |
| [Swift Expense Ledger](./swift-expense-ledger) | Swift 5.9+ (Swift Package Manager) | A Swift financial domain library that models categorized expenses in integer minor units and produces currency-safe summaries for an MVVM presentation layer. |
| [Swift Offline Route Planner](./swift-route-planner) | Swift 5.9+ (Swift Package Manager) | Compute shortest paths across a synthetic offline walking graph with deterministic Dijkstra traversal and disconnected-route handling. |
| [Kotlin TTL Cache](./kotlin-ttl-cache) | JDK 17+ and Gradle 8.10+ (Kotlin JVM) | An access-ordered, bounded cache with monotonic TTL expiry, dependency-injected time, and synchronized operations for mobile API repositories. |
| [Kotlin Card Controls](./kotlin-card-controls) | JDK 17+ and Gradle 8.10+ (Kotlin JVM) | A pure Kotlin card-control state machine with explicit transitions, optimistic revision checks, and idempotent request IDs. |

## Verification

Run `python3 verify.py` from this directory to run the six Python and TypeScript test suites and demos. The [automated checks](https://github.com/Puneetjaiswal01/Puneetjaiswal01/actions/workflows/mobile-portfolio.yml) run the tests and demos for all ten projects. Running the Swift and Kotlin checks locally requires their respective toolchains. Each project has its own run instructions and limitations.

### What the demos show

| Project | Expected behavior |
| --- | --- |
| Swift Expense Ledger | Prints a total in INR minor units and a breakdown by category. |
| Swift Offline Route Planner | Prints the chosen path and its total distance in meters. |
| Kotlin TTL Cache | Returns a cached value before its TTL and a cache miss after expiry. |
| Kotlin Card Controls | Processes a freeze and then an unfreeze with successive revisions. |
| Offline Sync Engine | Replays a queued edit and reports no conflicts for the sample record. |
| Settlement Reconciler | Prints an empty discrepancy list for the matching sample files. |
| Payment Webhook Inbox | Processes one signed event and identifies its repeat as a duplicate. |
| Resilient API Client | Recovers after a temporary response failure. |
| Ride Match Service | Prints an eligible driver and the straight-line distance. |
| Mobile Release Gate | Approves the sample metrics and reports the result of each threshold. |

These are libraries and CLI demonstrations, not complete App Store or Play Store applications. No employer source, real transactions, private resume details, or production credentials are included.

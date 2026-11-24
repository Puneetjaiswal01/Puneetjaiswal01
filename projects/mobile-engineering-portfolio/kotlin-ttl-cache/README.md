# Kotlin TTL Cache

An access-ordered, bounded cache with monotonic TTL expiry, dependency-injected time, and synchronized operations for mobile API repositories.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: JDK 17+ and Gradle 8.10+ (Kotlin JVM).

```sh
cd kotlin-ttl-cache
gradle run
gradle test
```

## Design

LinkedHashMap maintains LRU order. Expired entries are purged before capacity eviction, avoiding eviction of fresh entries while expired data remains. Synchronized methods make individual operations atomic. Injected monotonic time makes expiration tests deterministic.

## Limitations and next steps

JVM library and console demo, not a Compose application. Memory-only cache with fixed TTL; no request coalescing or encrypted storage. Use short-lived, non-sensitive API data and add repository adapters in an Android app.

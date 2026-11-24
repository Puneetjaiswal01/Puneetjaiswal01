# Swift Offline Route Planner

Compute shortest paths across a synthetic offline walking graph with deterministic Dijkstra traversal and disconnected-route handling.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Swift 5.9+ (Swift Package Manager).

```sh
cd swift-route-planner
swift run Demo
swift test
```

## Design

The graph is validated on construction. A pure routing engine returns a route or nil for unreachable nodes; invalid nodes throw. Sorted tie breaking makes test results stable. Complexity is O(V² + E), suitable for small offline campus graphs.

## Limitations and next steps

Synthetic graph only: no Google Maps code, road data, turn-by-turn navigation, GPS, or map UI. Use a priority queue and a geographic graph adapter for larger datasets.

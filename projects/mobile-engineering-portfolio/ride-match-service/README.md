# Ride Match Service

Rank available drivers by great-circle distance with geographic validation, capacity filters, and deterministic tie breaking.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Python 3.12+.

```sh
cd ride-match-service
python3 app.py
python3 -m unittest -v
```

## Design

The matching function is pure and independent of storage. Haversine distance is clamped against floating-point rounding. Ranking uses driver IDs to make equal-distance results stable.

## Limitations and next steps

Distance is straight-line, not road travel time. No dispatch locks, live GPS collection, maps API, or real passenger data. Add a spatial index and atomic driver reservations at scale.

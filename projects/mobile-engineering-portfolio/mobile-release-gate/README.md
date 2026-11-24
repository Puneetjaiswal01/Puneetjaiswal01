# Mobile Release Gate

Evaluate synthetic mobile release telemetry against versioned quality thresholds and generate a machine-readable go/no-go report.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Python 3.12+.

```sh
cd mobile-release-gate
python3 app.py fixtures/metrics.json
python3 -m unittest -v
```

## Design

A data-only policy defines minimum crash-free sessions and test coverage plus maximum startup p95 and critical findings. Missing, non-finite, out-of-range, and wrong-type metrics fail closed. The CLI exits 1 when a gate fails.

## Limitations and next steps

Metrics must come from trusted CI inputs. This tool does not measure coverage or audit security and does not imply certification. Add signed artifacts and real telemetry adapters before release use.

# Settlement Reconciler

Compare payment ledger and settlement CSVs using exact integer minor units. Detect missing records, mismatched amounts, and duplicate references without silently overwriting them.

An original educational portfolio project. All fixtures are synthetic; this is not employer source code or a production service.

## Run

Requirements: Python 3.12+.

```sh
cd settlement-reconciler
python3 app.py fixtures/ledger.csv fixtures/settlements.csv
python3 -m unittest -v
```

## Design

CSV adapters validate schemas and amounts before a pure reconciliation function groups references. Output is deterministic JSON suitable for downstream review. Exit code 1 means differences were detected, 2 means malformed input.

## Limitations and next steps

Single currency per run; currency conversion and processor fees are deliberately excluded. Extend with currency columns and explicit fee rules before connecting real exports.

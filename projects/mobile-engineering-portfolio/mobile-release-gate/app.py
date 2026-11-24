import argparse
import json
from math import isfinite

POLICY = {'crash_free_pct': (99.5, 100, 'percent'), 'coverage_pct': (80, 100, 'percent'), 'startup_p95_ms': (0, 1500, 'latency'), 'critical_findings': (0, 0, 'count')}


def evaluate(metrics):
    checks = []
    for name, (minimum, maximum, kind) in POLICY.items():
        value = metrics.get(name)
        valid = type(value) in (int, float) and isfinite(value)
        if kind == 'count' and valid:
            valid = value == int(value)
        passed = valid and minimum <= value <= maximum
        checks.append({'metric': name, 'value': value, 'passed': bool(passed), 'allowed': [minimum, maximum]})
    return {'approved': all(c['passed'] for c in checks), 'checks': checks}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('metrics')
    args = parser.parse_args()
    try:
        with open(args.metrics) as stream:
            metrics = json.load(stream)
        if not isinstance(metrics, dict):
            raise ValueError('Metrics must be a JSON object')
        result = evaluate(metrics)
        print(json.dumps(result, indent=2, allow_nan=False))
        raise SystemExit(0 if result['approved'] else 1)
    except (ValueError, OSError) as error:
        parser.exit(2, f'{error}\n')

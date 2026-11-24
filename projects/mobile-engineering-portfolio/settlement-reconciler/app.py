import argparse
import csv
import json
from collections import defaultdict


def load(path):
    with open(path, newline='', encoding='utf-8') as stream:
        reader = csv.DictReader(stream)
        if reader.fieldnames != ['reference', 'amount_minor']:
            raise ValueError('Expected reference,amount_minor columns')
        rows = []
        for row in reader:
            reference = (row['reference'] or '').strip()
            amount = int(row['amount_minor'])
            if not reference or amount < 0:
                raise ValueError('Reference must be nonempty and amount nonnegative')
            rows.append((reference, amount))
        return rows


def reconcile(ledger, settlements):
    sides = []
    for rows in (ledger, settlements):
        grouped = defaultdict(list)
        for reference, amount in rows:
            grouped[reference].append(amount)
        sides.append(grouped)
    left, right = sides
    findings = []
    for reference in sorted(left.keys() | right.keys()):
        a, b = left[reference], right[reference]
        if len(a) > 1 or len(b) > 1:
            status = 'duplicate'
        elif not a:
            status = 'missing_ledger'
        elif not b:
            status = 'missing_settlement'
        elif a != b:
            status = 'amount_mismatch'
        else:
            continue
        findings.append(dict(reference=reference, status=status, ledger=a, settlement=b))
    return findings


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ledger')
    parser.add_argument('settlements')
    args = parser.parse_args()
    try:
        result = reconcile(load(args.ledger), load(args.settlements))
        print(json.dumps(result, indent=2))
        raise SystemExit(bool(result))
    except (OSError, ValueError) as error:
        parser.exit(2, f'{error}\n')

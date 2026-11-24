import unittest
from app import reconcile, load

class ReconciliationTests(unittest.TestCase):
    def test_matches(self):
        self.assertEqual(reconcile([('a', 100)], [('a', 100)]), [])
    def test_all_discrepancies(self):
        result = reconcile([('a', 1), ('b', 1), ('d', 1), ('d', 1)], [('a', 2), ('c', 1), ('d', 1)])
        self.assertEqual([x['status'] for x in result], ['amount_mismatch', 'missing_settlement', 'missing_ledger', 'duplicate'])
    def test_fixture(self):
        self.assertEqual(reconcile(load('fixtures/ledger.csv'), load('fixtures/settlements.csv')), [])

import unittest
from app import evaluate

class GateTests(unittest.TestCase):
    def setUp(self):
        self.metrics = dict(crash_free_pct=99.5, coverage_pct=80, startup_p95_ms=1500, critical_findings=0)
    def test_boundaries(self):
        self.assertTrue(evaluate(self.metrics)['approved'])
    def test_bad_inputs_fail_closed(self):
        for bad in [None, True, '100', float('nan'), float('inf'), -1, 101]:
            self.assertFalse(evaluate({**self.metrics, 'coverage_pct': bad})['approved'])
        self.assertFalse(evaluate({})['approved'])
    def test_security_blocks_release(self):
        self.assertFalse(evaluate({**self.metrics, 'critical_findings': 1})['approved'])

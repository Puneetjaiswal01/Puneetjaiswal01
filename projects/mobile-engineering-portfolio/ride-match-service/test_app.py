import unittest
from app import distance, Driver, match

class MatchingTests(unittest.TestCase):
    def test_known_distance_and_dateline(self):
        self.assertAlmostEqual(distance((0, 0), (0, 1)), 111.195, places=2)
        self.assertLess(distance((0, 179.99), (0, -179.99)), 3)
    def test_filters_and_ties(self):
        drivers = [Driver('b', (0, 0), 4), Driver('a', (0, 0), 4), Driver('c', (0, 0), 1), Driver('d', (0, 0), 4, False)]
        self.assertEqual([d['driver_id'] for d in match((0, 0), drivers, 2)], ['a', 'b'])
    def test_bad_coordinates(self):
        for point in [(91, 0), (0, 181), (float('nan'), 0)]:
            with self.assertRaises(ValueError):
                match(point, [])

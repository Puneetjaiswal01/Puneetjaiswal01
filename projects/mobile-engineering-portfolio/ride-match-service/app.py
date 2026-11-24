from dataclasses import dataclass
from math import asin, cos, isfinite, radians, sin, sqrt
import json


def validate(point):
    lat, lon = point
    if not all(isfinite(v) for v in point) or not (-90 <= lat <= 90 and -180 <= lon <= 180):
        raise ValueError('Invalid latitude/longitude')


def distance(a, b):
    validate(a)
    validate(b)
    lat1, lon1, lat2, lon2 = map(radians, (*a, *b))
    hav = sin((lat2-lat1)/2)**2 + cos(lat1)*cos(lat2)*sin((lon2-lon1)/2)**2
    return 6371.0088 * 2 * asin(sqrt(min(1, max(0, hav))))


@dataclass(frozen=True)
class Driver:
    id: str
    point: tuple
    seats: int
    available: bool = True


def match(pickup, drivers, passengers=1, radius_km=5):
    validate(pickup)
    if passengers < 1 or not isfinite(radius_km) or radius_km < 0:
        raise ValueError('Invalid passenger count or radius')
    ranked = []
    for driver in drivers:
        if driver.available and driver.seats >= passengers:
            km = distance(pickup, driver.point)
            if km <= radius_km:
                ranked.append({'driver_id': driver.id, 'distance_km': km})
    return sorted(ranked, key=lambda item: (item['distance_km'], item['driver_id']))


if __name__ == '__main__':
    print(json.dumps(match((0, 0), [Driver('demo-a', (0.01, 0), 4), Driver('demo-b', (1, 1), 2)]), indent=2))

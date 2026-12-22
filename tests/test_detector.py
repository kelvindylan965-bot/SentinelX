
import unittest
from datetime import datetime

from analyzer.detector import detect_brute_force


class TestBruteForceDetection(unittest.TestCase):

    def setUp(self):
        self.base_time = datetime(2026, 12, 15, 8, 0, 0)

    def create_event(self, minutes, seconds=0):
        timestamp = self.base_time.replace(
            minute=minutes,
            second=seconds
        )

        return {
            "timestamp": timestamp,
            "level": "WARNING",
            "username": "admin",
            "ip": "203.0.113.15",
            "message": "Failed login for user admin"
        }

    def test_brute_force_within_five_minutes(self):

        events = [
            self.create_event(0, 5),
            self.create_event(0, 10),
            self.create_event(0, 19)
        ]

        alerts = detect_brute_force(events)

        self.assertEqual(len(alerts), 1)
        self.assertEqual(alerts[0]["attempts"], 3)

    def test_no_alert_for_spread_attempts(self):

        events = [
            self.create_event(0, 5),
            self.create_event(30, 10),
            self.create_event(0, 0)
        ]

        events[2]["timestamp"] = self.base_time.replace(
            hour=11,
            minute=0,
            second=0
        )

        alerts = detect_brute_force(events)

        self.assertEqual(len(alerts), 0)


if __name__ == "__main__":
    unittest.main()

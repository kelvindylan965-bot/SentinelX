
import unittest
from datetime import datetime

from analyzer.access_detector import detect_unauthorized_access


class TestUnauthorizedAccessDetector(unittest.TestCase):

    def create_event(self, level, message):
        return {
            "timestamp": datetime(2026, 12, 16, 8, 30, 0),
            "level": level,
            "username": "root",
            "ip": "198.51.100.25",
            "message": message
        }

    def test_detect_unauthorized_access(self):

        events = [
            self.create_event(
                "ERROR",
                "Unauthorized access attempt for user root"
            )
        ]

        alerts = detect_unauthorized_access(events)

        self.assertEqual(len(alerts), 1)
        self.assertEqual(
            alerts[0]["type"],
            "UNAUTHORIZED_ACCESS"
        )
        self.assertEqual(alerts[0]["severity"], "HIGH")
        self.assertEqual(alerts[0]["source_ip"], "198.51.100.25")

    def test_ignore_successful_login(self):

        events = [
            self.create_event(
                "INFO",
                "Login successful for user root"
            )
        ]

        alerts = detect_unauthorized_access(events)

        self.assertEqual(len(alerts), 0)

    def test_ignore_unrelated_error(self):

        events = [
            self.create_event(
                "ERROR",
                "Database connection failed"
            )
        ]

        alerts = detect_unauthorized_access(events)

        self.assertEqual(len(alerts), 0)


if __name__ == "__main__":
    unittest.main()


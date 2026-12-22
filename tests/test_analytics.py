
import unittest

from analyzer.analytics import generate_analytics


class TestAnalytics(unittest.TestCase):

    def setUp(self):

        self.events = [{}, {}, {}, {}]

        self.alerts = [
            {
                "type": "BRUTE_FORCE",
                "severity": "HIGH",
                "source_ip": "203.0.113.15",
                "targeted_users": ["admin", "root"]
            },
            {
                "type": "UNAUTHORIZED_ACCESS",
                "severity": "HIGH",
                "source_ip": "198.51.100.25",
                "username": "root"
            }
        ]

    def test_total_counts(self):

        result = generate_analytics(
            self.events,
            self.alerts
        )

        self.assertEqual(result["total_events"], 4)
        self.assertEqual(result["total_alerts"], 2)

    def test_threat_type_counts(self):

        result = generate_analytics(
            self.events,
            self.alerts
        )

        self.assertEqual(
            result["threat_types"]["BRUTE_FORCE"],
            1
        )

        self.assertEqual(
            result["threat_types"]["UNAUTHORIZED_ACCESS"],
            1
        )

    def test_severity_distribution(self):

        result = generate_analytics(
            self.events,
            self.alerts
        )

        self.assertEqual(
            result["severity_distribution"]["HIGH"],
            2
        )

    def test_top_source_ips(self):

        result = generate_analytics(
            self.events,
            self.alerts
        )

        self.assertEqual(
            result["top_source_ips"][0][0],
            "203.0.113.15"
        )

    def test_targeted_users(self):

        result = generate_analytics(
            self.events,
            self.alerts
        )

        self.assertEqual(
            result["top_targeted_users"][0],
            ("root", 2)
        )


if __name__ == "__main__":
    unittest.main()

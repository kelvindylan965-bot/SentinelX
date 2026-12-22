
import unittest
import tempfile
from pathlib import Path

from analyzer.alert_manager import (
    validate_alert,
    summarize_alerts,
    save_alerts,
    load_alerts
)


class TestAlertManager(unittest.TestCase):

    def setUp(self):
        self.valid_alert = {
            "type": "BRUTE_FORCE",
            "severity": "HIGH",
            "source_ip": "203.0.113.15",
            "description": "Possible brute-force attack detected"
        }

    def test_valid_alert(self):
        self.assertTrue(validate_alert(self.valid_alert))

    def test_invalid_alert(self):
        invalid_alert = {
            "type": "BRUTE_FORCE",
            "severity": "HIGH"
        }

        self.assertFalse(validate_alert(invalid_alert))

    def test_severity_summary(self):
        alerts = [
            self.valid_alert,
            {
                "type": "UNAUTHORIZED_ACCESS",
                "severity": "MEDIUM",
                "source_ip": "198.51.100.25",
                "description": "Unauthorized access detected"
            }
        ]

        summary = summarize_alerts(alerts)

        self.assertEqual(summary["HIGH"], 1)
        self.assertEqual(summary["MEDIUM"], 1)
        self.assertEqual(summary["LOW"], 0)

    def test_save_and_load_alerts(self):
        with tempfile.TemporaryDirectory() as temp_dir:

            file_path = Path(temp_dir) / "alerts.json"

            saved_path = save_alerts(
                [self.valid_alert],
                str(file_path)
            )

            report = load_alerts(saved_path)

            self.assertEqual(report["total_alerts"], 1)
            self.assertEqual(
                report["severity_summary"]["HIGH"],
                1
            )

    def test_invalid_alert_is_not_saved(self):
        invalid_alert = {
            "type": "BRUTE_FORCE"
        }

        with tempfile.TemporaryDirectory() as temp_dir:

            file_path = Path(temp_dir) / "alerts.json"

            save_alerts(
                [invalid_alert],
                str(file_path)
            )

            report = load_alerts(str(file_path))

            self.assertEqual(report["total_alerts"], 0)


if __name__ == "__main__":
    unittest.main()

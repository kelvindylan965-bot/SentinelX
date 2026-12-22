
from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from .models import SecurityAlert, SecurityEvent


class SecurityAPITests(TestCase):

    def setUp(self):
        """
        Create an authenticated test analyst and sample records.
        """

        self.client = APIClient()

        self.user = User.objects.create_user(
            username="testanalyst",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=self.user)

        # Create sample security alerts
        SecurityAlert.objects.create(
            alert_type="BRUTE_FORCE",
            severity="HIGH",
            source_ip="203.0.113.15",
            description="Brute-force attack detected.",
            is_resolved=False,
        )

        SecurityAlert.objects.create(
            alert_type="UNAUTHORIZED_ACCESS",
            severity="HIGH",
            source_ip="198.51.100.25",
            description="Unauthorized access detected.",
            is_resolved=True,
        )

        # Create sample security events
        SecurityEvent.objects.create(
            timestamp="2026-12-14T08:15:22Z",
            level="WARNING",
            username="admin",
            source_ip="203.0.113.15",
            message="Failed login for admin.",
        )

        SecurityEvent.objects.create(
            timestamp="2026-12-14T08:20:30Z",
            level="INFO",
            username="kelvin",
            source_ip="192.168.1.10",
            message="Successful login.",
        )

    def test_alert_list(self):
        response = self.client.get("/api/alerts/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)

    def test_unresolved_alert_filter(self):
        response = self.client.get("/api/alerts/?is_resolved=false")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertFalse(response.data["results"][0]["is_resolved"])

    def test_event_username_filter(self):
        response = self.client.get("/api/events/?username=admin")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["username"], "admin")

    def test_event_level_filter(self):
        response = self.client.get("/api/events/?level=WARNING")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_pagination(self):
        response = self.client.get("/api/events/?page=1&page_size=1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)
        self.assertEqual(len(response.data["results"]), 1)

    def test_invalid_resolution_filter(self):
        response = self.client.get("/api/alerts/?is_resolved=maybe")
        self.assertEqual(response.status_code, 400)

    def test_alert_resolution_update(self):
        alert = SecurityAlert.objects.get(alert_type="BRUTE_FORCE")

        response = self.client.patch(
            f"/api/alerts/{alert.id}/",
            {
                "is_resolved": True,
                "investigation_notes": "Investigation completed.",
            },
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        alert.refresh_from_db()
        self.assertTrue(alert.is_resolved)
        self.assertEqual(
            alert.investigation_notes,
            "Investigation completed."
        )
        self.assertIsNotNone(alert.resolved_at)

    def test_unauthenticated_access_is_denied(self):
        unauthenticated_client = APIClient()
        response = unauthenticated_client.get("/api/alerts/")
        self.assertEqual(response.status_code, 403)

    def test_analytics_overview(self):
        """
        Verify that analytics returns correct database statistics.
        """

        response = self.client.get("/api/analytics/")
        self.assertEqual(response.status_code, 200)

        # Verify total records
        self.assertEqual(response.data["total_events"], 2)
        self.assertEqual(response.data["total_alerts"], 2)

        # Verify resolved and unresolved alerts
        self.assertEqual(response.data["resolved_alerts"], 1)
        self.assertEqual(response.data["unresolved_alerts"], 1)

        # Verify resolution percentage
        self.assertEqual(response.data["resolution_rate"], 50.0)

        # Verify threat distribution
        self.assertEqual(
            response.data["threat_distribution"],
            {
                "BRUTE_FORCE": 1,
                "UNAUTHORIZED_ACCESS": 1,
            }
        )

        # Verify severity distribution
        self.assertEqual(
            response.data["severity_distribution"],
            {"HIGH": 2}
        )

        # Verify event-level distribution
        self.assertEqual(
            response.data["event_level_distribution"],
            {
                "INFO": 1,
                "WARNING": 1,
                "ERROR": 0,
            }
        )

        # Verify top source IPs
        source_ips = {
            item["source_ip"]: item["total"]
            for item in response.data["top_source_ips"]
        }

        self.assertEqual(
            source_ips,
            {
                "203.0.113.15": 1,
                "198.51.100.25": 1,
            }
        )

        # Verify targeted accounts
        self.assertEqual(
            response.data["top_targeted_users"],
            [
                {
                    "username": "admin",
                    "total": 1,
                }
            ]
        )

        # Verify recent alerts
        self.assertEqual(len(response.data["recent_alerts"]), 2)

        self.assertIn(
            "alert_type",
            response.data["recent_alerts"][0]
        )

    def test_analytics_with_no_alerts(self):
        """
        Verify analytics handles an empty alert database safely.
        """

        SecurityAlert.objects.all().delete()

        response = self.client.get("/api/analytics/")

        self.assertEqual(response.status_code, 200)

        self.assertEqual(response.data["total_alerts"], 0)
        self.assertEqual(response.data["resolved_alerts"], 0)
        self.assertEqual(response.data["unresolved_alerts"], 0)
        self.assertEqual(response.data["resolution_rate"], 0.0)
        self.assertEqual(response.data["recent_alerts"], [])

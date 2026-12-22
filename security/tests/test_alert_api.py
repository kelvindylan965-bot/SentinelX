
from django.urls import reverse
from django.contrib.auth import get_user_model

from rest_framework.test import APITestCase

from security.models import SecurityAlert


class SecurityAlertAPITests(APITestCase):

    def setUp(self):
        """
        Create an authenticated test user and sample alerts.
        """

        User = get_user_model()

        self.user = User.objects.create_user(
            username="testuser",
            password="TestPassword123!"
        )

        # Authenticate all requests made by this test client.
        self.client.force_authenticate(user=self.user)

        self.alert1 = SecurityAlert.objects.create(
            alert_type="BRUTE_FORCE",
            severity="HIGH",
            source_ip="203.0.113.15",
            description="Multiple failed login attempts",
            is_resolved=False,
        )

        self.alert2 = SecurityAlert.objects.create(
            alert_type="UNAUTHORIZED_ACCESS",
            severity="HIGH",
            source_ip="198.51.100.25",
            description="Unauthorized root access detected",
            is_resolved=False,
        )

        self.alert3 = SecurityAlert.objects.create(
            alert_type="BRUTE_FORCE",
            severity="MEDIUM",
            source_ip="192.0.2.10",
            description="Repeated login failures",
            is_resolved=True,
        )

        self.url = reverse("alert-list")

    def test_alert_list_returns_paginated_results(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 3)
        self.assertEqual(len(response.data["results"]), 3)

    def test_search_by_source_ip(self):
        response = self.client.get(
            self.url,
            {"search": "198.51.100.25"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["source_ip"],
            "198.51.100.25"
        )

    def test_search_by_description(self):
        response = self.client.get(
            self.url,
            {"search": "root access"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_search_by_alert_type(self):
        response = self.client.get(
            self.url,
            {"search": "UNAUTHORIZED_ACCESS"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_filter_by_severity(self):
        response = self.client.get(
            self.url,
            {"severity": "HIGH"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)

    def test_filter_by_alert_type(self):
        response = self.client.get(
            self.url,
            {"alert_type": "BRUTE_FORCE"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)

    def test_filter_unresolved_alerts(self):
        response = self.client.get(
            self.url,
            {"is_resolved": "false"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)

    def test_filter_resolved_alerts(self):
        response = self.client.get(
            self.url,
            {"is_resolved": "true"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_combined_filters(self):
        response = self.client.get(
            self.url,
            {
                "severity": "HIGH",
                "alert_type": "BRUTE_FORCE",
                "is_resolved": "false",
            }
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_invalid_resolution_filter_returns_400(self):
        response = self.client.get(
            self.url,
            {"is_resolved": "maybe"}
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.data)

    def test_pagination_limits_results(self):
        response = self.client.get(
            self.url,
            {"page_size": 2}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 3)
        self.assertEqual(len(response.data["results"]), 2)
        self.assertIsNotNone(response.data["next"])

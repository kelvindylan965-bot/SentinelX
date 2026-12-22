
from django.db import models


class SecurityEvent(models.Model):

    LOG_LEVEL_CHOICES = [
        ("INFO", "Information"),
        ("WARNING", "Warning"),
        ("ERROR", "Error"),
    ]

    timestamp = models.DateTimeField()

    level = models.CharField(
        max_length=10,
        choices=LOG_LEVEL_CHOICES
    )

    username = models.CharField(max_length=150)

    source_ip = models.GenericIPAddressField()

    message = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.level} - {self.username} - {self.source_ip}"


class SecurityAlert(models.Model):

    ALERT_TYPES = [
        ("BRUTE_FORCE", "Brute Force"),
        ("UNAUTHORIZED_ACCESS", "Unauthorized Access"),
    ]

    SEVERITY_LEVELS = [
        ("HIGH", "High"),
        ("MEDIUM", "Medium"),
        ("LOW", "Low"),
    ]

    alert_type = models.CharField(
        max_length=50,
        choices=ALERT_TYPES
    )

    severity = models.CharField(
        max_length=10,
        choices=SEVERITY_LEVELS
    )

    source_ip = models.GenericIPAddressField()

    description = models.TextField()

    investigation_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    is_resolved = models.BooleanField(default=False)

    resolved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.alert_type} - {self.severity} - {self.source_ip}"

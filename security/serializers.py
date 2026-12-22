
from django.utils import timezone
from rest_framework import serializers

from .models import SecurityAlert, SecurityEvent


class SecurityAlertSerializer(serializers.ModelSerializer):

    class Meta:
        model = SecurityAlert

        fields = [
            "id",
            "alert_type",
            "severity",
            "source_ip",
            "description",
            "investigation_notes",
            "created_at",
            "is_resolved",
            "resolved_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "resolved_at",
        ]

    def update(self, instance, validated_data):
        """
        Automatically manage the alert resolution timestamp.
        """

        is_resolved = validated_data.get(
            "is_resolved",
            instance.is_resolved
        )

        # Record the time when an alert is first resolved
        if is_resolved and not instance.is_resolved:
            validated_data["resolved_at"] = timezone.now()

        # Clear the timestamp when an alert is reopened
        elif not is_resolved:
            validated_data["resolved_at"] = None

        return super().update(instance, validated_data)


class SecurityEventSerializer(serializers.ModelSerializer):

    class Meta:
        model = SecurityEvent

        fields = [
            "id",
            "timestamp",
            "level",
            "username",
            "source_ip",
            "message",
            "created_at",
        ]

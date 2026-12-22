
from django.contrib import admin
from django.utils import timezone

from .models import SecurityEvent, SecurityAlert


@admin.register(SecurityEvent)
class SecurityEventAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "timestamp",
        "level",
        "username",
        "source_ip",
    )

    list_filter = (
        "level",
        "timestamp",
    )

    search_fields = (
        "username",
        "source_ip",
        "message",
    )

    ordering = ("-timestamp",)


@admin.register(SecurityAlert)
class SecurityAlertAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "alert_type",
        "severity",
        "source_ip",
        "is_resolved",
        "created_at",
        "resolved_at",
    )

    list_filter = (
        "alert_type",
        "severity",
        "is_resolved",
        "created_at",
    )

    search_fields = (
        "source_ip",
        "description",
        "investigation_notes",
    )

    readonly_fields = (
        "created_at",
        "resolved_at",
    )

    ordering = ("-created_at",)

    def save_model(self, request, obj, form, change):

        if obj.is_resolved and obj.resolved_at is None:
            obj.resolved_at = timezone.now()

        elif not obj.is_resolved:
            obj.resolved_at = None

        super().save_model(request, obj, form, change)

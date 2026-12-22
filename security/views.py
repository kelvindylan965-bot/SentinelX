
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from .models import SecurityAlert, SecurityEvent
from .serializers import (
    SecurityAlertSerializer,
    SecurityEventSerializer,
)


class SecurityPagination(PageNumberPagination):
    """
    Control the number of records returned per API request.
    """

    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 50




@api_view(["GET"])
def alert_list(request):
    """
    Return security alerts with searching, filtering and pagination.
    """

    alerts = SecurityAlert.objects.all().order_by("-created_at")

    # General search
    search = request.query_params.get("search", "").strip()

    if search:
        alerts = alerts.filter(
            Q(source_ip__icontains=search)
            | Q(description__icontains=search)
            | Q(alert_type__icontains=search)
        )

    # Filter by severity
    severity = request.query_params.get("severity")

    if severity:
        alerts = alerts.filter(severity__iexact=severity)

    # Filter by alert type
    alert_type = request.query_params.get("alert_type")

    if alert_type:
        alerts = alerts.filter(alert_type__iexact=alert_type)

    # Filter by resolution status
    is_resolved = request.query_params.get("is_resolved")

    if is_resolved is not None:
        if is_resolved.lower() == "true":
            alerts = alerts.filter(is_resolved=True)

        elif is_resolved.lower() == "false":
            alerts = alerts.filter(is_resolved=False)

        else:
            return Response(
                {"error": "Invalid resolution filter."},
                status=400
            )

    # Pagination
    paginator = SecurityPagination()

    paginated_alerts = paginator.paginate_queryset(
        alerts,
        request
    )

    serializer = SecurityAlertSerializer(
        paginated_alerts,
        many=True
    )

    return paginator.get_paginated_response(serializer.data)


@api_view(["GET", "PUT", "PATCH"])
def alert_detail(request, pk):
    """
    Retrieve or update an individual security alert.
    """

    alert = get_object_or_404(SecurityAlert, pk=pk)

    if request.method == "GET":
        serializer = SecurityAlertSerializer(alert)
        return Response(serializer.data)

    partial = request.method == "PATCH"

    serializer = SecurityAlertSerializer(
        alert,
        data=request.data,
        partial=partial
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response(serializer.data)


@api_view(["GET"])
def event_list(request):
    """
    Return security events with searching, filtering and pagination.
    """

    events = SecurityEvent.objects.all().order_by("-timestamp")

    # General text search
    search = request.query_params.get("search", "").strip()

    if search:
        events = events.filter(
            Q(username__icontains=search)
            | Q(source_ip__icontains=search)
            | Q(message__icontains=search)
            | Q(level__icontains=search)
        )

    # Filter by log level
    level = request.query_params.get("level")

    if level:
        events = events.filter(level__iexact=level)

    # Filter by username
    username = request.query_params.get("username")

    if username:
        events = events.filter(username__iexact=username)

    # Filter by source IP
    source_ip = request.query_params.get("source_ip")

    if source_ip:
        events = events.filter(source_ip=source_ip)

    # Pagination
    paginator = SecurityPagination()

    paginated_events = paginator.paginate_queryset(
        events,
        request
    )

    serializer = SecurityEventSerializer(
        paginated_events,
        many=True
    )

    return paginator.get_paginated_response(serializer.data)


@api_view(["GET"])
def analytics_overview(request):
    """
    Return security statistics for the SentinelX dashboard.
    """

    total_events = SecurityEvent.objects.count()
    total_alerts = SecurityAlert.objects.count()

    resolved_alerts = SecurityAlert.objects.filter(
        is_resolved=True
    ).count()

    unresolved_alerts = SecurityAlert.objects.filter(
        is_resolved=False
    ).count()

    resolution_rate = (
        round((resolved_alerts / total_alerts) * 100, 2)
        if total_alerts > 0
        else 0.0
    )

    threat_distribution = {
        item["alert_type"]: item["total"]
        for item in (
            SecurityAlert.objects
            .values("alert_type")
            .annotate(total=Count("id"))
            .order_by("-total")
        )
    }

    severity_distribution = {
        item["severity"]: item["total"]
        for item in (
            SecurityAlert.objects
            .values("severity")
            .annotate(total=Count("id"))
            .order_by("-total")
        )
    }

    top_source_ips = list(
        SecurityAlert.objects
        .values("source_ip")
        .annotate(total=Count("id"))
        .order_by("-total")[:5]
    )

    top_targeted_users = list(
        SecurityEvent.objects
        .filter(
            level="WARNING",
            message__icontains="failed login"
        )
        .values("username")
        .annotate(total=Count("id"))
        .order_by("-total")[:5]
    )

    event_level_distribution = {
        item["level"]: item["total"]
        for item in (
            SecurityEvent.objects
            .values("level")
            .annotate(total=Count("id"))
            .order_by("level")
        )
    }

    for level, label in SecurityEvent.LOG_LEVEL_CHOICES:
        event_level_distribution.setdefault(level, 0)

    recent_alerts = SecurityAlert.objects.order_by(
        "-created_at"
    )[:5]

    recent_alerts_serializer = SecurityAlertSerializer(
        recent_alerts,
        many=True
    )

    analytics = {
        "total_events": total_events,
        "total_alerts": total_alerts,
        "resolved_alerts": resolved_alerts,
        "unresolved_alerts": unresolved_alerts,
        "resolution_rate": resolution_rate,
        "threat_distribution": threat_distribution,
        "severity_distribution": severity_distribution,
        "event_level_distribution": event_level_distribution,
        "top_source_ips": top_source_ips,
        "top_targeted_users": top_targeted_users,
        "recent_alerts": recent_alerts_serializer.data,
    }

    return Response(analytics)


from collections import Counter


def generate_analytics(events, alerts):
    """
    Generate security statistics from processed events and alerts.
    """

    # Count detected threats by type
    threat_counts = Counter(
        alert["type"] for alert in alerts
    )

    # Count alerts by severity
    severity_counts = Counter(
        alert["severity"].upper() for alert in alerts
    )

    # Count source IP addresses
    source_ip_counts = Counter(
        alert["source_ip"] for alert in alerts
    )

    # Count targeted usernames
    username_counts = Counter(
        username
        for alert in alerts
        for username in (
            alert.get("targeted_users", [])
            if alert["type"] == "BRUTE_FORCE"
            else [alert["username"]]
            if "username" in alert
            else []
        )
    )

    analytics = {
        "total_events": len(events),
        "total_alerts": len(alerts),
        "threat_types": dict(threat_counts),
        "severity_distribution": dict(severity_counts),
        "top_source_ips": source_ip_counts.most_common(5),
        "top_targeted_users": username_counts.most_common(5)
    }

    return analytics

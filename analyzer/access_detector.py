
def detect_unauthorized_access(events):
    """
    Detect unauthorized access attempts from security log events.
    """

    alerts = []

    for event in events:

        message = event.get("message", "").lower()

        is_unauthorized = (
            event.get("level") == "ERROR"
            and "unauthorized access attempt" in message
        )

        if not is_unauthorized:
            continue

        alert = {
            "type": "UNAUTHORIZED_ACCESS",
            "severity": "HIGH",
            "source_ip": event["ip"],
            "username": event["username"],
            "timestamp": event["timestamp"].isoformat(),
            "description": (
                f"Unauthorized access attempt detected "
                f"for user {event['username']} "
                f"from {event['ip']}"
            )
        }

        alerts.append(alert)

    return alerts

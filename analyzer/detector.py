
from collections import defaultdict
from datetime import timedelta


def detect_brute_force(
    events,
    threshold=3,
    window_minutes=5
):
    """
    Detect repeated failed login attempts from the same IP
    within a specified time window.
    """

    failed_attempts = defaultdict(list)

    # Part 1: Collect failed login events by IP address
    for event in events:

        message = event.get("message", "").lower()

        is_failed_login = (
            event.get("level") == "WARNING"
            and "failed login" in message
        )

        if is_failed_login:
            ip_address = event["ip"]
            failed_attempts[ip_address].append(event)

    alerts = []

    # Part 2: Analyse each IP address
    for ip_address, ip_events in failed_attempts.items():

        # Arrange events chronologically
        ip_events.sort(
            key=lambda event: event["timestamp"]
        )

        left = 0

        # Part 3: Apply sliding-window detection
        for right in range(len(ip_events)):

            while (
                ip_events[right]["timestamp"]
                - ip_events[left]["timestamp"]
                > timedelta(minutes=window_minutes)
            ):
                left += 1

            attempts = right - left + 1

            # Part 4: Generate an alert when threshold is reached
            if attempts >= threshold:

                window_events = ip_events[left:right + 1]

                # Extract unique targeted accounts
                targeted_users = sorted({
                    event["username"]
                    for event in window_events
                })

                # Build detailed security alert
                alert = {
                    "type": "BRUTE_FORCE",
                    "severity": "HIGH",
                    "source_ip": ip_address,
                    "attempts": attempts,
                    "targeted_users": targeted_users,
                    "targeted_account_count": len(targeted_users),
                    "time_window_minutes": window_minutes,
                    "first_attempt": (
                        window_events[0]["timestamp"].isoformat()
                    ),
                    "last_attempt": (
                        window_events[-1]["timestamp"].isoformat()
                    ),
                    "description": (
                        f"Possible brute-force attack detected "
                        f"from {ip_address} within "
                        f"{window_minutes} minutes"
                    )
                }

                alerts.append(alert)

                # Generate only one alert per IP in this run
                break

    return alerts

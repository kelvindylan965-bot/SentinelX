
import json
from datetime import datetime
from pathlib import Path


def validate_alert(alert):
    """
    Check whether a security alert contains the required fields.
    """

    required_fields = [
        "type",
        "severity",
        "source_ip",
        "description"
    ]

    return all(
        field in alert and alert[field] is not None
        for field in required_fields
    )


def summarize_alerts(alerts):
    """
    Generate a summary of security alerts by severity.
    """

    summary = {
        "HIGH": 0,
        "MEDIUM": 0,
        "LOW": 0,
        "UNKNOWN": 0
    }

    for alert in alerts:
        severity = alert.get("severity", "UNKNOWN").upper()

        if severity in summary:
            summary[severity] += 1
        else:
            summary["UNKNOWN"] += 1

    return summary


def save_alerts(alerts, file_path="reports/alerts.json"):
    """
    Validate and save security alerts into a JSON report.
    """

    valid_alerts = [
        alert for alert in alerts
        if validate_alert(alert)
    ]

    report = {
        "generated_at": datetime.now().isoformat(),
        "total_alerts": len(valid_alerts),
        "severity_summary": summarize_alerts(valid_alerts),
        "alerts": valid_alerts
    }

    report_path = Path(file_path)
    report_path.parent.mkdir(parents=True, exist_ok=True)

    with report_path.open("w", encoding="utf-8") as file:
        json.dump(report, file, indent=4)

    return str(report_path)


def load_alerts(file_path="reports/alerts.json"):
    """
    Load previously saved security alerts.
    """

    try:
        with open(file_path, "r", encoding="utf-8") as file:
            return json.load(file)

    except FileNotFoundError:
        return None

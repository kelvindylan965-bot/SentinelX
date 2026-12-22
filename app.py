
from analyzer.log_parser import parse_log_file
from analyzer.detector import detect_brute_force
from analyzer.access_detector import detect_unauthorized_access
from analyzer.alert_manager import save_alerts, load_alerts
from analyzer.analytics import generate_analytics


LOG_FILE = "logs/sample.log"


def main():

    # Part 1: Read and parse security logs
    events = parse_log_file(LOG_FILE)

    print("\n===== SENTINELX SECURITY ANALYZER =====")
    print(f"\nTotal events processed: {len(events)}")

    # Part 2: Run detection modules
    brute_force_alerts = detect_brute_force(events)
    unauthorized_alerts = detect_unauthorized_access(events)

    # Part 3: Combine generated alerts
    alerts = brute_force_alerts + unauthorized_alerts

    print(f"Security alerts generated: {len(alerts)}")

    # Part 4: Display security alerts
    for alert in alerts:

        print("\n========== SECURITY ALERT ==========")

        print(f"Type:           {alert['type']}")
        print(f"Severity:       {alert['severity']}")
        print(f"Source IP:      {alert['source_ip']}")

        if alert["type"] == "BRUTE_FORCE":

            print(f"Failed attempts: {alert['attempts']}")
            print(f"Targeted users: {alert['targeted_users']}")
            print(f"Targeted account count: {alert['targeted_account_count']}")
            print(f"Detection window: {alert['time_window_minutes']} minutes")
            print(f"First attempt:  {alert['first_attempt']}")
            print(f"Last attempt:   {alert['last_attempt']}")

        elif alert["type"] == "UNAUTHORIZED_ACCESS":

            print(f"Username:       {alert['username']}")
            print(f"Timestamp:      {alert['timestamp']}")

        print(f"Description:    {alert['description']}")

    # Part 5: Generate security analytics
    analytics = generate_analytics(events, alerts)

    print("\n========== SECURITY ANALYTICS ==========")

    print(f"Total events: {analytics['total_events']}")
    print(f"Total alerts: {analytics['total_alerts']}")

    print("\nThreat distribution:")

    for threat, count in analytics["threat_types"].items():
        print(f"{threat}: {count}")

    print("\nSeverity distribution:")

    for severity, count in analytics["severity_distribution"].items():
        print(f"{severity}: {count}")

    print("\nTop source IP addresses:")

    for ip_address, count in analytics["top_source_ips"]:
        print(f"{ip_address}: {count} alert(s)")

    print("\nMost targeted usernames:")

    for username, count in analytics["top_targeted_users"]:
        print(f"{username}: {count} alert(s)")

    # Part 6: Save security report
    report_path = save_alerts(alerts)

    print(f"\nSecurity report saved to: {report_path}")

    # Part 7: Retrieve saved report
    report = load_alerts(report_path)

    if report:
        print(f"Saved alerts retrieved: {report['total_alerts']}")
        print(f"Severity summary: {report['severity_summary']}")


if __name__ == "__main__":
    main()

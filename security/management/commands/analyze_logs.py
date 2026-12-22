
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.conf import settings
from django.utils import timezone

from analyzer.log_parser import parse_log_file
from analyzer.detector import detect_brute_force
from analyzer.access_detector import detect_unauthorized_access

from security.models import SecurityEvent, SecurityAlert


class Command(BaseCommand):

    help = "Analyse security logs and save events and alerts."

    def handle(self, *args, **options):

        log_file = Path(settings.BASE_DIR) / "logs" / "sample.log"

        if not log_file.exists():
            raise CommandError(f"Log file not found: {log_file}")

        # Part 1: Parse security logs
        events = parse_log_file(log_file)

        self.stdout.write(f"Events parsed: {len(events)}")

        # Part 2: Run detection algorithms
        brute_force_alerts = detect_brute_force(events)
        unauthorized_alerts = detect_unauthorized_access(events)

        alerts = brute_force_alerts + unauthorized_alerts

        self.stdout.write(f"Alerts detected: {len(alerts)}")

        # Part 3: Save security events
        saved_events = 0

        for event in events:

            event_timestamp = event["timestamp"]

            if timezone.is_naive(event_timestamp):
                event_timestamp = timezone.make_aware(event_timestamp)

            _, created = SecurityEvent.objects.get_or_create(
                timestamp=event_timestamp,
                level=event["level"],
                username=event["username"],
                source_ip=event["ip"],
                message=event["message"],
            )

            if created:
                saved_events += 1

        # Part 4: Save security alerts
        saved_alerts = 0

        for alert in alerts:

            _, created = SecurityAlert.objects.get_or_create(
                alert_type=alert["type"],
                severity=alert["severity"],
                source_ip=alert["source_ip"],
                description=alert["description"],
            )

            if created:
                saved_alerts += 1

        # Part 5: Display results
        self.stdout.write(
            self.style.SUCCESS(f"New events saved: {saved_events}")
        )

        self.stdout.write(
            self.style.SUCCESS(f"New alerts saved: {saved_alerts}")
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Security log analysis completed successfully."
            )
        )

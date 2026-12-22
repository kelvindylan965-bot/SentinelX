
import re
from datetime import datetime


def parse_log_line(line):
    """
    Convert a raw security log line into structured data.
    """

    pattern = (
        r"(?P<timestamp>\d{4}-\d{2}-\d{2} "
        r"\d{2}:\d{2}:\d{2}) "
        r"(?P<level>INFO|WARNING|ERROR) "
        r".*?user (?P<username>\w+) "
        r".*?from (?P<ip>\d{1,3}(?:\.\d{1,3}){3})"
    )

    match = re.search(pattern, line)

    if not match:
        return None

    data = match.groupdict()

    # Extract only the message after the timestamp and log level.
    message_match = re.match(
        r"^\d{4}-\d{2}-\d{2} "
        r"\d{2}:\d{2}:\d{2} "
        r"(?:INFO|WARNING|ERROR)\s+"
        r"(?P<message>.*)$",
        line
    )

    data["message"] = message_match.group("message").strip()

    data["timestamp"] = datetime.strptime(
        data["timestamp"],
        "%Y-%m-%d %H:%M:%S"
    )

    return data


def parse_log_file(file_path):
    """
    Read a log file and parse all valid entries.
    """

    events = []

    with open(file_path, "r", encoding="utf-8") as file:
        for line in file:
            event = parse_log_line(line.strip())

            if event:
                events.append(event)

    return events

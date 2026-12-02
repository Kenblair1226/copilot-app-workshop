"""Deterministic work scheduling with half-open intervals in one local zone."""
from datetime import datetime, timedelta, time
from zoneinfo import ZoneInfo


def aware(value):
    if not isinstance(value, str):
        raise ValueError("時間必須是 ISO8601 字串。")
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError as error:
        raise ValueError("時間必須是合法的 ISO8601 字串。") from error
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise ValueError("時間必須包含時區偏移。")
    return parsed


def week_bounds(reference, timezone):
    zone = ZoneInfo(timezone)
    now = aware(reference).astimezone(zone)
    monday = now.date() - timedelta(days=now.weekday())
    return now, datetime.combine(monday, time.min, zone), datetime.combine(monday + timedelta(days=7), time.min, zone)


def local_intervals(events, timezone):
    zone = ZoneInfo(timezone)
    busy = []
    for event in events:
        start = aware(event["start"]).astimezone(zone)
        end = aware(event["end"]).astimezone(zone)
        if end <= start:
            raise ValueError("行事曆事件結束時間必須晚於開始時間。")
        busy.append((start, end))
    return busy


def free_slots(events, reference, timezone):
    now, start, end = week_bounds(reference, timezone)
    zone = ZoneInfo(timezone)
    busy = sorted(local_intervals(events, timezone))
    slots = []
    for offset in range(5):
        day = start.date() + timedelta(days=offset)
        left = max(datetime.combine(day, time(9), zone), now)
        right = datetime.combine(day, time(17), zone)
        if left >= right:
            continue
        cursor = left
        for a, b in sorted(busy):
            if b <= cursor or a >= right:
                continue
            if a > cursor:
                slots.append((cursor, min(a, right)))
            cursor = max(cursor, b)
        if cursor < right:
            slots.append((cursor, right))
    return slots


def allocate(tasks, events, reference, timezone):
    slots = free_slots(events, reference, timezone)
    now, week_start, week_end = week_bounds(reference, timezone)
    zone = ZoneInfo(timezone)
    output = []
    for task in tasks:
        task = dict(task)
        minutes = task["estimate_minutes"]
        if type(minutes) is not int or not 1 <= minutes <= 480:
            raise ValueError("任務時長必須是 1–480 分鐘的整數。")
        deadline = aware(task["deadline"]).astimezone(zone) if task["deadline"] else None
        task["overdue"] = deadline is not None and deadline <= now
        task["scheduled_start"] = task["scheduled_end"] = None
        for i, (a, b) in enumerate(slots):
            finish = a + timedelta(minutes=minutes)
            if finish <= b and (deadline is None or finish <= deadline):
                if not (week_start <= a < finish <= week_end):
                    raise ValueError("排程必須完整落在目前本機週內。")
                task["scheduled_start"] = a.isoformat()
                task["scheduled_end"] = finish.isoformat()
                slots[i] = (finish, b)
                break
        if task["scheduled_start"]:
            task["scheduling_note"] = "建議時段，未寫入 Outlook"
        elif task["overdue"]:
            task["scheduling_note"] = "已過截止時間，且未寫入 Outlook，請人工處理。"
        else:
            task["scheduling_note"] = "截止前沒有足夠的本週工作時段，未寫入 Outlook，請人工安排。"
        output.append(task)
    return output

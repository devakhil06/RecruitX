
import json

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from app.tasks import interview_reminder_tasks


class FakeQuery:
    def __init__(self, selections):
        self.selections = selections

    def join(self, *args):
        return self

    def filter(self, *args):
        return self

    def order_by(self, *args):
        return self

    def limit(self, value):
        self.batch_size = value
        return self

    def with_for_update(self, **kwargs):
        self.lock_options = kwargs
        return self

    def all(self):
        return self.selections


class FakeDB:
    def __init__(self, selections):
        self.selections = selections
        self.added_events = []
        self.committed = False
        self.rolled_back = False
        self.closed = False

    def query(self, *args):
        return FakeQuery(self.selections)

    def add(self, event):
        self.added_events.append(event)

    def commit(self):
        self.committed = True

    def rollback(self):
        self.rolled_back = True

    def close(self):
        self.closed = True


def make_selection():
    scheduled_at = (
        datetime.now(timezone.utc) + timedelta(hours=2)
    )

    selection = SimpleNamespace(
        candidate_id=10,
        job_id=20,
        scheduled_interview_at=scheduled_at,
        reminder_sent_at=None,
    )

    candidate = SimpleNamespace(
        id=10,
        full_name="Test Candidate",
        email="candidate@example.com",
    )

    job = SimpleNamespace(
        id=20,
        title="Python Backend Developer",
    )

    return selection, candidate, job


def test_scheduler_queues_valid_interview_reminder(monkeypatch):
    selection_data = make_selection()
    selection, candidate, job = selection_data

    db = FakeDB([selection_data])

    monkeypatch.setattr(
        interview_reminder_tasks,
        "SessionLocal",
        lambda: db,
    )

    result = (
        interview_reminder_tasks
        .send_interview_reminders.run()
    )

    assert result == {
        "status": "completed",
        "reminders_queued": 1,
    }

    assert len(db.added_events) == 1

    event = db.added_events[0]

    assert event.event_type == "email.send"
    assert event.status == "pending"

    payload = json.loads(event.payload)

    assert payload["email_type"] == "interview_reminder"
    assert payload["candidate_id"] == 10
    assert payload["job_id"] == 20
    assert payload["to_email"] == "candidate@example.com"
    assert payload["scheduled_at"] == (
        selection.scheduled_interview_at.isoformat()
    )

    assert "notification_key" in payload
    assert selection.reminder_sent_at is not None

    assert db.committed is True
    assert db.rolled_back is False
    assert db.closed is True


def test_scheduler_returns_zero_when_no_interviews_are_due(
    monkeypatch,
):
    db = FakeDB([])

    monkeypatch.setattr(
        interview_reminder_tasks,
        "SessionLocal",
        lambda: db,
    )

    result = (
        interview_reminder_tasks
        .send_interview_reminders.run()
    )

    assert result == {
        "status": "completed",
        "reminders_queued": 0,
    }

    assert db.added_events == []
    assert db.committed is True
    assert db.closed is True


def test_scheduler_creates_correct_interview_url(
    monkeypatch,
):
    selection_data = make_selection()

    db = FakeDB([selection_data])

    monkeypatch.setattr(
        interview_reminder_tasks,
        "SessionLocal",
        lambda: db,
    )

    monkeypatch.setenv(
        "FRONTEND_BASE_URL",
        "https://recruitx.example.com/",
    )

    result = (
        interview_reminder_tasks
        .send_interview_reminders.run()
    )

    payload = json.loads(db.added_events[0].payload)

    assert result["reminders_queued"] == 1

    # The notification body should contain the configured URL.
    assert (
        "https://recruitx.example.com/candidate/"
        "interview-preparation/20"
        in payload["body"]
    )


def test_scheduler_uses_indian_timezone_in_notification(
    monkeypatch,
):
    selection_data = make_selection()

    db = FakeDB([selection_data])

    monkeypatch.setattr(
        interview_reminder_tasks,
        "SessionLocal",
        lambda: db,
    )

    (
        interview_reminder_tasks
        .send_interview_reminders.run()
    )

    payload = json.loads(db.added_events[0].payload)

    # The email body should include the interview date/time
    # formatted in Indian Standard Time.
    expected_time = (
        selection_data[0].scheduled_interview_at
        .astimezone(timezone(timedelta(hours=5, minutes=30)))
        .strftime("%d %B %Y at %I:%M %p IST")
    )

    assert expected_time in payload["body"]


def test_scheduler_rolls_back_when_notification_creation_fails(
    monkeypatch,
):
    selection_data = make_selection()

    db = FakeDB([selection_data])

    monkeypatch.setattr(
        interview_reminder_tasks,
        "SessionLocal",
        lambda: db,
    )

    def fake_notification(**kwargs):
        raise RuntimeError("Template generation failed")

    monkeypatch.setattr(
        interview_reminder_tasks,
        "interview_reminder_notification",
        fake_notification,
    )

    try:
        (
            interview_reminder_tasks
            .send_interview_reminders.run()
        )
        assert False, "Expected notification generation to fail"

    except RuntimeError as error:
        assert str(error) == "Template generation failed"

    assert db.rolled_back is True
    assert db.committed is False
    assert db.closed is True


def test_scheduler_retry_window_and_batch_size():
    assert interview_reminder_tasks.BATCH_SIZE == 50
    assert interview_reminder_tasks.REMINDER_WINDOW_HOURS == 24

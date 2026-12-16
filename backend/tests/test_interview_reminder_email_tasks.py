
import pytest

from types import SimpleNamespace

from app.tasks import interview_reminder_email_tasks


class FakeQuery:
    def __init__(self, result):
        self.result = result

    def filter(self, *conditions):
        return self

    def first(self):
        return self.result


class FakeDB:
    def __init__(self, selection):
        self.selection = selection
        self.closed = False

    def query(self, *args):
        return FakeQuery(self.selection)

    def close(self):
        self.closed = True


def test_valid_interview_reminder_sends_email(monkeypatch):
    selection = SimpleNamespace(
        candidate_id=10,
        job_id=20,
        selection_status="selected",
        scheduled_interview_at=None,
    )

    db = FakeDB(selection)
    sent_emails = []

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "SessionLocal",
        lambda: db,
    )

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "send_email",
        lambda **kwargs: sent_emails.append(kwargs),
    )

    result = (
        interview_reminder_email_tasks
        .send_interview_reminder_email.run(
            10,
            20,
            "2026-12-17T10:00:00+05:30",
            "candidate@example.com",
            "Interview Reminder",
            "Your interview is approaching.",
        )
    )

    assert result["status"] == "sent"
    assert result["recipient"] == "candidate@example.com"
    assert result["candidate_id"] == 10
    assert result["job_id"] == 20

    assert len(sent_emails) == 1
    assert sent_emails[0]["to_email"] == "candidate@example.com"
    assert sent_emails[0]["subject"] == "Interview Reminder"
    assert sent_emails[0]["body"] == "Your interview is approaching."

    assert db.closed is True


def test_missing_interview_selection_skips_email(monkeypatch):
    db = FakeDB(None)
    sent_emails = []

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "SessionLocal",
        lambda: db,
    )

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "send_email",
        lambda **kwargs: sent_emails.append(kwargs),
    )

    result = (
        interview_reminder_email_tasks
        .send_interview_reminder_email.run(
            10,
            20,
            "2026-12-17T10:00:00+05:30",
            "candidate@example.com",
            "Interview Reminder",
            "Your interview is approaching.",
        )
    )

    assert result["status"] == "skipped"
    assert sent_emails == []
    assert db.closed is True


def test_timezone_naive_schedule_is_rejected(monkeypatch):
    db = FakeDB(None)

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "SessionLocal",
        lambda: db,
    )

    with pytest.raises(ValueError):
        (
            interview_reminder_email_tasks
            .send_interview_reminder_email.run(
                10,
                20,
                "2026-12-17T10:00:00",
                "candidate@example.com",
                "Interview Reminder",
                "Your interview is approaching.",
            )
        )

    assert db.closed is True


def test_interview_reminder_email_retries_on_delivery_failure(
    monkeypatch,
):
    class RetryRequested(Exception):
        pass

    db = FakeDB(
        SimpleNamespace(
            candidate_id=10,
            job_id=20,
            selection_status="selected",
            scheduled_interview_at=None,
        )
    )

    def fake_send_email(**kwargs):
        raise RuntimeError("SMTP server unavailable")

    def fake_retry(exc):
        assert str(exc) == "SMTP server unavailable"
        raise RetryRequested()

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "SessionLocal",
        lambda: db,
    )

    monkeypatch.setattr(
        interview_reminder_email_tasks,
        "send_email",
        fake_send_email,
    )

    monkeypatch.setattr(
        interview_reminder_email_tasks
        .send_interview_reminder_email,
        "retry",
        fake_retry,
    )

    with pytest.raises(RetryRequested):
        (
            interview_reminder_email_tasks
            .send_interview_reminder_email.run(
                10,
                20,
                "2026-12-17T10:00:00+05:30",
                "candidate@example.com",
                "Interview Reminder",
                "Your interview is approaching.",
            )
        )

    assert db.closed is True


def test_interview_reminder_email_retry_configuration():
    task = (
        interview_reminder_email_tasks
        .send_interview_reminder_email
    )

    assert task.max_retries == 3
    assert task.default_retry_delay == 30

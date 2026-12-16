
import pytest

from app.tasks import email_tasks


def test_send_email_task_successfully(monkeypatch):
    sent_emails = []

    def fake_send_email(to_email, subject, body):
        sent_emails.append({
            "to_email": to_email,
            "subject": subject,
            "body": body,
        })

    monkeypatch.setattr(
        email_tasks,
        "send_email",
        fake_send_email,
    )

    result = email_tasks.send_email_task.run(
        "candidate@example.com",
        "RecruitX Interview",
        "Your interview is scheduled.",
    )

    assert result == {
        "status": "sent",
        "recipient": "candidate@example.com",
    }

    assert len(sent_emails) == 1
    assert sent_emails[0]["to_email"] == "candidate@example.com"
    assert sent_emails[0]["subject"] == "RecruitX Interview"
    assert sent_emails[0]["body"] == (
        "Your interview is scheduled."
    )


def test_send_email_task_retries_when_delivery_fails(monkeypatch):
    class RetryRequested(Exception):
        pass

    def fake_send_email(to_email, subject, body):
        raise RuntimeError("SMTP server unavailable")

    def fake_retry(exc):
        assert str(exc) == "SMTP server unavailable"
        raise RetryRequested()

    monkeypatch.setattr(
        email_tasks,
        "send_email",
        fake_send_email,
    )

    monkeypatch.setattr(
        email_tasks.send_email_task,
        "retry",
        fake_retry,
    )

    with pytest.raises(RetryRequested):
        email_tasks.send_email_task.run(
            "candidate@example.com",
            "RecruitX Interview",
            "Your interview is scheduled.",
        )


def test_send_email_task_has_expected_retry_configuration():
    task = email_tasks.send_email_task

    assert task.max_retries == 3
    assert task.default_retry_delay == 30

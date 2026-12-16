
import pytest

from app.services import email_service


def configure_smtp(monkeypatch):
    monkeypatch.setenv("SMTP_HOST", "smtp.example.com")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.setenv("SMTP_USERNAME", "test@example.com")
    monkeypatch.setenv("SMTP_PASSWORD", "test-password")
    monkeypatch.setenv("SMTP_FROM_EMAIL", "noreply@example.com")
    monkeypatch.setenv("SMTP_FROM_NAME", "RecruitX")


class FakeSMTP:
    def __init__(self, host, port, timeout):
        self.host = host
        self.port = port
        self.timeout = timeout
        self.ehlo_calls = 0
        self.starttls_called = False
        self.login_details = None
        self.sent_message = None

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return False

    def ehlo(self):
        self.ehlo_calls += 1

    def starttls(self):
        self.starttls_called = True

    def login(self, username, password):
        self.login_details = (username, password)

    def send_message(self, message):
        self.sent_message = message


def test_send_email_successfully(monkeypatch):
    configure_smtp(monkeypatch)

    smtp_instances = []

    def fake_smtp(host, port, timeout):
        smtp = FakeSMTP(host, port, timeout)
        smtp_instances.append(smtp)
        return smtp

    monkeypatch.setattr(
        email_service.smtplib,
        "SMTP",
        fake_smtp,
    )

    result = email_service.send_email(
        to_email="candidate@example.com",
        subject="Interview Invitation",
        body="Your interview has been scheduled.",
    )

    assert result is None
    assert len(smtp_instances) == 1

    smtp = smtp_instances[0]

    assert smtp.host == "smtp.example.com"
    assert smtp.port == 587
    assert smtp.timeout == 20
    assert smtp.ehlo_calls == 2
    assert smtp.starttls_called is True

    assert smtp.login_details == (
        "test@example.com",
        "test-password",
    )

    assert smtp.sent_message["To"] == "candidate@example.com"
    assert smtp.sent_message["Subject"] == "Interview Invitation"
    assert smtp.sent_message["From"] == (
        "RecruitX <noreply@example.com>"
    )

    assert smtp.sent_message.get_content().strip() == (
        "Your interview has been scheduled."
    )


def test_send_email_rejects_missing_smtp_configuration(
    monkeypatch,
):
    for setting in (
        "SMTP_HOST",
        "SMTP_USERNAME",
        "SMTP_PASSWORD",
        "SMTP_FROM_EMAIL",
    ):
        monkeypatch.delenv(setting, raising=False)

    with pytest.raises(ValueError, match="Missing SMTP configuration"):
        email_service.send_email(
            "candidate@example.com",
            "Test",
            "Test body",
        )


def test_send_email_rejects_empty_recipient(monkeypatch):
    configure_smtp(monkeypatch)

    with pytest.raises(
        ValueError,
        match="Recipient email cannot be empty",
    ):
        email_service.send_email(
            "   ",
            "Test subject",
            "Test body",
        )


def test_send_email_rejects_empty_subject(monkeypatch):
    configure_smtp(monkeypatch)

    with pytest.raises(
        ValueError,
        match="Email subject cannot be empty",
    ):
        email_service.send_email(
            "candidate@example.com",
            "   ",
            "Test body",
        )


def test_send_email_uses_default_sender_name(monkeypatch):
    configure_smtp(monkeypatch)
    monkeypatch.delenv("SMTP_FROM_NAME")

    smtp_instances = []

    def fake_smtp(host, port, timeout):
        smtp = FakeSMTP(host, port, timeout)
        smtp_instances.append(smtp)
        return smtp

    monkeypatch.setattr(
        email_service.smtplib,
        "SMTP",
        fake_smtp,
    )

    email_service.send_email(
        "candidate@example.com",
        "Test subject",
        "Test body",
    )

    assert smtp_instances[0].sent_message["From"] == (
        "RecruitX <noreply@example.com>"
    )


def test_send_email_propagates_smtp_delivery_failure(
    monkeypatch,
):
    configure_smtp(monkeypatch)

    class FailingSMTP(FakeSMTP):
        def send_message(self, message):
            raise RuntimeError("SMTP delivery failed")

    monkeypatch.setattr(
        email_service.smtplib,
        "SMTP",
        FailingSMTP,
    )

    with pytest.raises(
        RuntimeError,
        match="SMTP delivery failed",
    ):
        email_service.send_email(
            "candidate@example.com",
            "Test subject",
            "Test body",
        )

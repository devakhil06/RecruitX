
import os
import smtplib

from email.message import EmailMessage


def send_email(
    to_email: str,
    subject: str,
    body: str,
) -> None:
    """
    Send a plain-text email using the configured SMTP server.
    """

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    from_email = os.getenv("SMTP_FROM_EMAIL")
    from_name = os.getenv("SMTP_FROM_NAME", "RecruitX")

    required_settings = {
        "SMTP_HOST": smtp_host,
        "SMTP_USERNAME": smtp_username,
        "SMTP_PASSWORD": smtp_password,
        "SMTP_FROM_EMAIL": from_email,
    }

    missing_settings = [
        name
        for name, value in required_settings.items()
        if not value
    ]

    if missing_settings:
        raise ValueError(
            "Missing SMTP configuration: "
            + ", ".join(missing_settings)
        )

    if not to_email.strip():
        raise ValueError("Recipient email cannot be empty")

    if not subject.strip():
        raise ValueError("Email subject cannot be empty")

    message = EmailMessage()

    message["From"] = f"{from_name} <{from_email}>"
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    with smtplib.SMTP(
        smtp_host,
        smtp_port,
        timeout=20,
    ) as server:
        server.ehlo()
        server.starttls()
        server.ehlo()

        server.login(
            smtp_username,
            smtp_password,
        )

        server.send_message(message)



import logging

from app.celery_app import celery_app
from app.services.email_service import send_email


logger = logging.getLogger(__name__)


@celery_app.task(
    name="app.tasks.email_tasks.send_email_task",
    bind=True,
    max_retries=3,
    default_retry_delay=30,
)
def send_email_task(
    self,
    to_email: str,
    subject: str,
    body: str,
):
    try:
        send_email(
            to_email=to_email,
            subject=subject,
            body=body,
        )

        logger.info(
            "Email sent successfully to %s",
            to_email,
        )

        return {
            "status": "sent",
            "recipient": to_email,
        }

    except Exception as error:
        logger.exception(
            "Email delivery failed for %s",
            to_email,
        )

        raise self.retry(exc=error)


import logging

from datetime import datetime

from app.celery_app import celery_app
from app.database import SessionLocal
from app.models.job_selection import JobSelection
from app.services.email_service import send_email


logger = logging.getLogger(__name__)


@celery_app.task(
    name="app.tasks.interview_reminder_email_tasks.send_interview_reminder_email",
    bind=True,
    max_retries=3,
    default_retry_delay=30,
)
def send_interview_reminder_email(
    self,
    candidate_id: int,
    job_id: int,
    scheduled_at: str,
    to_email: str,
    subject: str,
    body: str,
):
    db = SessionLocal()

    try:
        scheduled_datetime = datetime.fromisoformat(scheduled_at)

        if (
            scheduled_datetime.tzinfo is None
            or scheduled_datetime.utcoffset() is None
        ):
            raise ValueError(
                "Reminder schedule must include a timezone"
            )

        # Verify that the interview still has this exact schedule.
        selection = db.query(JobSelection).filter(
            JobSelection.candidate_id == candidate_id,
            JobSelection.job_id == job_id,
            JobSelection.selection_status == "selected",
            JobSelection.scheduled_interview_at == scheduled_datetime,
        ).first()

        if selection is None:
            logger.info(
                "Skipping outdated interview reminder for "
                "candidate %s and job %s",
                candidate_id,
                job_id,
            )

            return {
                "status": "skipped",
                "reason": "Interview was rescheduled or selection changed",
                "candidate_id": candidate_id,
                "job_id": job_id,
            }

    except Exception:
        logger.exception(
            "Failed to validate interview reminder for candidate %s",
            candidate_id,
        )
        raise

    finally:
        db.close()

    try:
        send_email(
            to_email=to_email,
            subject=subject,
            body=body,
        )

        logger.info(
            "Interview reminder sent successfully to %s",
            to_email,
        )

        return {
            "status": "sent",
            "recipient": to_email,
            "candidate_id": candidate_id,
            "job_id": job_id,
        }

    except Exception as error:
        logger.exception(
            "Interview reminder delivery failed for %s",
            to_email,
        )

        raise self.retry(exc=error)

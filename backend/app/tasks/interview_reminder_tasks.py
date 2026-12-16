
import json
import logging
import os

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from app.celery_app import celery_app
from app.database import SessionLocal
from app.models.job_selection import JobSelection
from app.models.user import User
from app.models.job import Job
from app.models.outbox_event import OutboxEvent
from app.services.email_templates import interview_reminder_notification


logger = logging.getLogger(__name__)

BATCH_SIZE = 50
REMINDER_WINDOW_HOURS = 24


@celery_app.task(
    name="app.tasks.interview_reminder_tasks.send_interview_reminders"
)
def send_interview_reminders():
    db = SessionLocal()

    queued = 0
    now = datetime.now(timezone.utc)
    reminder_deadline = now + timedelta(
        hours=REMINDER_WINDOW_HOURS
    )

    try:
        selections = (
            db.query(JobSelection, User, Job)
            .join(User, User.id == JobSelection.candidate_id)
            .join(Job, Job.id == JobSelection.job_id)
            .filter(
                JobSelection.selection_status == "selected",
                JobSelection.scheduled_interview_at > now,
                JobSelection.scheduled_interview_at <= reminder_deadline,
                JobSelection.reminder_sent_at.is_(None),
                User.is_active.is_(True),
            )
            .order_by(JobSelection.scheduled_interview_at.asc())
            .limit(BATCH_SIZE)
            .with_for_update(
                skip_locked=True,
                of=JobSelection,
            )
            .all()
        )

        frontend_base_url = os.getenv(
            "FRONTEND_BASE_URL",
            "http://localhost:5173"
        ).rstrip("/")

        for selection, candidate, job in selections:
            scheduled_at = selection.scheduled_interview_at.isoformat()

            interview_url = (
                f"{frontend_base_url}/candidate/"
                f"interview-preparation/{job.id}"
            )

            scheduled_local = (
                selection.scheduled_interview_at
                .astimezone(ZoneInfo("Asia/Kolkata"))
            )

            scheduled_text = scheduled_local.strftime(
                "%d %B %Y at %I:%M %p IST"
            )

            subject, body = interview_reminder_notification(
                candidate_name=candidate.full_name,
                job_title=job.title,
                scheduled_at=scheduled_text,
                interview_url=interview_url,
            )

            event = OutboxEvent(
                event_type="email.send",
                payload=json.dumps({
                    "email_type": "interview_reminder",
                    "candidate_id": candidate.id,
                    "job_id": job.id,
                    "scheduled_at": scheduled_at,
                    "to_email": candidate.email,
                    "subject": subject,
                    "body": body,
                    "notification_key": (
                        f"interview-reminder:job:{job.id}:"
                        f"candidate:{candidate.id}:"
                        f"scheduled:{scheduled_at}"
                    ),
                }),
                status="pending",
            )

            db.add(event)

            selection.reminder_sent_at = now
            queued += 1

        db.commit()

        logger.info(
            "Interview reminder check completed. Queued: %s",
            queued,
        )

        return {
            "status": "completed",
            "reminders_queued": queued,
        }

    except Exception:
        db.rollback()
        logger.exception("Interview reminder task failed")
        raise

    finally:
        db.close()

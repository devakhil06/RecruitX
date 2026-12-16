
import json
import logging

from datetime import datetime, timedelta, timezone

from sqlalchemy import or_

from app.celery_app import celery_app
from app.database import SessionLocal
from app.models.outbox_event import OutboxEvent


logger = logging.getLogger(__name__)

MAX_DISPATCH_ATTEMPTS = 5
INITIAL_RETRY_DELAY_SECONDS = 15
MAX_RETRY_DELAY_SECONDS = 300
BATCH_SIZE = 50


def calculate_retry_delay(attempts: int) -> int:
    delay = INITIAL_RETRY_DELAY_SECONDS * (2 ** (attempts - 1))
    return min(delay, MAX_RETRY_DELAY_SECONDS)


@celery_app.task(
    name="app.tasks.outbox_tasks.dispatch_pending_events"
)
def dispatch_pending_events():
    db = SessionLocal()

    dispatched = 0
    failed = 0

    now = datetime.now(timezone.utc)

    try:
        events = (
            db.query(OutboxEvent)
            .filter(
                OutboxEvent.status == "pending",
                or_(
                    OutboxEvent.next_attempt_at.is_(None),
                    OutboxEvent.next_attempt_at <= now
                )
            )
            .order_by(OutboxEvent.created_at.asc())
            .limit(BATCH_SIZE)
            .with_for_update(skip_locked=True)
            .all()
        )

        for event in events:
            event.attempts += 1

            try:
                payload = json.loads(event.payload)

                if event.event_type == "resume.uploaded":
                    resume_id = payload.get("resume_id")

                    if (
                        not isinstance(resume_id, int)
                        or isinstance(resume_id, bool)
                    ):
                        raise ValueError("Invalid or missing resume_id")

                    celery_app.send_task(
                        "app.tasks.resume_tasks.process_resume",
                        args=[resume_id],
                        task_id=str(event.event_id),
                    )

                elif event.event_type == "email.send":
                    required_fields = (
                        "to_email",
                        "subject",
                        "body",
                    )

                    if not all(
                        isinstance(payload.get(field), str)
                        and payload[field].strip()
                        for field in required_fields
                    ):
                        raise ValueError(
                            "Email event has missing or invalid fields"
                        )

                    if payload.get("email_type") == "interview_reminder":
                        candidate_id = payload.get("candidate_id")
                        job_id = payload.get("job_id")
                        scheduled_at = payload.get("scheduled_at")

                        if (
                            not isinstance(candidate_id, int)
                            or isinstance(candidate_id, bool)
                            or not isinstance(job_id, int)
                            or isinstance(job_id, bool)
                            or not isinstance(scheduled_at, str)
                            or not scheduled_at.strip()
                        ):
                            raise ValueError(
                                "Interview reminder has invalid "
                                "candidate_id, job_id, or scheduled_at"
                            )

                        celery_app.send_task(
                            "app.tasks.interview_reminder_email_tasks."
                            "send_interview_reminder_email",
                            args=[
                                candidate_id,
                                job_id,
                                scheduled_at,
                                payload["to_email"],
                                payload["subject"],
                                payload["body"],
                            ],
                            task_id=str(event.event_id),
                        )

                    else:
                        celery_app.send_task(
                            "app.tasks.email_tasks.send_email_task",
                            args=[
                                payload["to_email"],
                                payload["subject"],
                                payload["body"],
                            ],
                            task_id=str(event.event_id),
                        )

                else:
                    raise ValueError(
                        f"Unsupported event type: {event.event_type}"
                    )

                event.status = "published"
                event.processed_at = datetime.now(timezone.utc)
                event.next_attempt_at = None
                event.last_error = None

                dispatched += 1

            except Exception as error:
                event.last_error = str(error)[:2000]

                if event.attempts >= MAX_DISPATCH_ATTEMPTS:
                    event.status = "failed"
                    event.next_attempt_at = None
                else:
                    delay = calculate_retry_delay(event.attempts)

                    event.next_attempt_at = (
                        datetime.now(timezone.utc)
                        + timedelta(seconds=delay)
                    )

                failed += 1

                logger.exception(
                    "Failed to dispatch outbox event %s "
                    "(attempt %s/%s)",
                    event.event_id,
                    event.attempts,
                    MAX_DISPATCH_ATTEMPTS,
                )

        db.commit()

        return {
            "status": "completed",
            "dispatched": dispatched,
            "failed": failed,
        }

    except Exception:
        db.rollback()
        logger.exception("Outbox dispatcher failed")
        raise

    finally:
        db.close()


import json
import logging

from datetime import datetime, timezone

from celery.exceptions import Retry
from sqlalchemy import text

from app.celery_app import celery_app
from app.database import SessionLocal, engine
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.user import User
from app.models.outbox_event import OutboxEvent
from app.models.rpa_automation_log import RPAAutomationLog
from app.services.resume_parser import extract_pdf_text
from app.services.resume_nlp import extract_candidate_information
from app.services.email_templates import validation_notification


logger = logging.getLogger(__name__)


def finish_rpa_log(db, log_id, status, error=None):
    """Update an RPA execution log without interrupting the main task."""

    if log_id is None:
        return

    try:
        log = (
            db.query(RPAAutomationLog)
            .filter(RPAAutomationLog.id == log_id)
            .first()
        )

        if log:
            log.status = status
            log.completed_at = datetime.now(timezone.utc)
            log.error_message = str(error)[:2000] if error else None
            db.commit()

    except Exception:
        db.rollback()
        logger.exception("Could not update RPA log %s", log_id)


@celery_app.task(
    name="app.tasks.resume_tasks.process_resume",
    bind=True,
    max_retries=3,
    default_retry_delay=10,
)
def process_resume(self, resume_id: int):
    db = SessionLocal()

    lock_connection = None
    lock_acquired = False
    rpa_log_id = None

    try:
        # Create one execution record for this attempt.
        try:
            rpa_log = RPAAutomationLog(
                task_type="resume.process",
                entity_type="resume",
                entity_id=resume_id,
                status="running",
                attempts=self.request.retries + 1,
                started_at=datetime.now(timezone.utc),
            )

            db.add(rpa_log)
            db.commit()
            db.refresh(rpa_log)

            rpa_log_id = rpa_log.id

        except Exception:
            db.rollback()
            logger.exception(
                "Could not create RPA log for resume %s",
                resume_id
            )

        # Acquire the existing PostgreSQL advisory lock.
        lock_connection = engine.connect()

        lock_acquired = lock_connection.execute(
            text("SELECT pg_try_advisory_lock(0, :resume_id)"),
            {"resume_id": resume_id}
        ).scalar()

        if not lock_acquired:
            finish_rpa_log(db, rpa_log_id, "skipped")

            return {
                "status": "already_processing",
                "resume_id": resume_id
            }

        resume = (
            db.query(Resume)
            .filter(Resume.id == resume_id)
            .first()
        )

        if not resume:
            finish_rpa_log(db, rpa_log_id, "skipped")

            return {
                "status": "not_found",
                "resume_id": resume_id
            }

        candidate = (
            db.query(User)
            .filter(User.id == resume.user_id)
            .first()
        )

        profile = (
            db.query(ResumeProfile)
            .filter(ResumeProfile.resume_id == resume_id)
            .first()
        )

        if profile is None:
            profile = ResumeProfile(
                resume_id=resume_id,
                processing_status="pending"
            )

            db.add(profile)
            db.commit()
            db.refresh(profile)

        if profile.processing_status in ("completed", "needs_ocr"):
            finish_rpa_log(db, rpa_log_id, "skipped")

            return {
                "status": "already_processed",
                "resume_id": resume_id,
                "processing_status": profile.processing_status
            }

        profile.processing_status = "processing"
        profile.processing_error = None
        db.commit()

        # Extract PDF text.
        pdf_data = extract_pdf_text(resume.file_path)

        if pdf_data["status"] == "needs_ocr":
            profile.extracted_text = ""
            profile.skills = []
            profile.education = []
            profile.experience = []
            profile.projects = []
            profile.evidence_snippets = []
            profile.processing_status = "needs_ocr"
            profile.processed_at = datetime.now(timezone.utc)

            db.commit()

            finish_rpa_log(db, rpa_log_id, "needs_ocr")

            return {
                "status": "needs_ocr",
                "resume_id": resume_id
            }

        # Extract candidate information using NLP.
        nlp_data = extract_candidate_information(
            pdf_data["extracted_text"]
        )

        profile.extracted_text = pdf_data["extracted_text"]
        profile.skills = nlp_data["skills"]
        profile.education = nlp_data["education"]
        profile.experience = nlp_data["experience"]
        profile.projects = nlp_data["projects"]
        profile.evidence_snippets = nlp_data["evidence_snippets"]
        profile.processing_status = "completed"
        profile.processing_error = None
        profile.processed_at = datetime.now(timezone.utc)

        # Create the validation email event in the same transaction.
        if candidate and candidate.email and candidate.is_active:
            subject, body = validation_notification(
                candidate_name=candidate.full_name,
                validation_message=(
                    "Your resume has been processed successfully. "
                    "Please log in to RecruitX to review your extracted "
                    "skills, education, experience, and projects."
                )
            )

            email_event = OutboxEvent(
                event_type="email.send",
                payload=json.dumps({
                    "to_email": candidate.email,
                    "subject": subject,
                    "body": body
                }),
                status="pending"
            )

            db.add(email_event)

        # Save the completed profile and email event together.
        db.commit()

        if candidate and candidate.email and candidate.is_active:
            logger.info(
                "Resume validation email event created for candidate %s",
                candidate.id
            )

        finish_rpa_log(db, rpa_log_id, "completed")

        return {
            "status": "completed",
            "resume_id": resume_id,
            "skills_count": len(nlp_data["skills"]),
            "education_evidence_count": len(nlp_data["education"]),
            "experience_evidence_count": len(nlp_data["experience"]),
            "projects_count": len(nlp_data["projects"])
        }

    except Retry:
        raise

    except Exception as error:
        db.rollback()

        # Preserve the existing resume failure tracking.
        try:
            profile = (
                db.query(ResumeProfile)
                .filter(ResumeProfile.resume_id == resume_id)
                .first()
            )

            if profile:
                profile.processing_status = "failed"
                profile.processing_error = str(error)[:2000]
                profile.processed_at = datetime.now(timezone.utc)
                db.commit()

        except Exception:
            db.rollback()
            logger.exception(
                "Could not update failed resume profile %s",
                resume_id
            )

        # Record whether Celery will retry this execution.
        log_status = (
            "retrying"
            if self.request.retries < self.max_retries
            else "failed"
        )

        finish_rpa_log(
            db,
            rpa_log_id,
            log_status,
            error
        )

        raise self.retry(exc=error)

    finally:
        try:
            if lock_connection is not None:
                try:
                    if lock_acquired:
                        lock_connection.execute(
                            text(
                                "SELECT pg_advisory_unlock(0, :resume_id)"
                            ),
                            {"resume_id": resume_id}
                        )
                        lock_connection.commit()

                except Exception:
                    lock_connection.invalidate()
                    raise

                finally:
                    lock_connection.close()

        finally:
            db.close()

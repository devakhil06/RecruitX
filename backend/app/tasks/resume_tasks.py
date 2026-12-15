
from datetime import datetime, timezone

from celery.exceptions import Retry
from sqlalchemy import text

from app.celery_app import celery_app
from app.database import SessionLocal, engine
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.services.resume_parser import extract_pdf_text
from app.services.resume_nlp import extract_candidate_information


@celery_app.task(
    name="app.tasks.resume_tasks.process_resume",
    bind=True,
    max_retries=3,
    default_retry_delay=10,
)
def process_resume(self, resume_id: int):
    db = SessionLocal()

    # Dedicated connection keeps the PostgreSQL advisory lock
    # active throughout processing, including across commits.
    lock_connection = None
    lock_acquired = False

    try:
        lock_connection = engine.connect()

        lock_acquired = lock_connection.execute(
            text("SELECT pg_try_advisory_lock(0, :resume_id)"),
            {"resume_id": resume_id}
        ).scalar()

        if not lock_acquired:
            return {
                "status": "already_processing",
                "resume_id": resume_id
            }

        # Find the uploaded resume.
        resume = (
            db.query(Resume)
            .filter(Resume.id == resume_id)
            .first()
        )

        if not resume:
            return {
                "status": "not_found",
                "resume_id": resume_id
            }

        # Find or create its profile.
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

        # Avoid unnecessary duplicate processing.
        if profile.processing_status in ("completed", "needs_ocr"):
            return {
                "status": "already_processed",
                "resume_id": resume_id,
                "processing_status": profile.processing_status
            }

        # Mark processing as started.
        profile.processing_status = "processing"
        profile.processing_error = None
        db.commit()

        # Extract text from the PDF.
        pdf_data = extract_pdf_text(resume.file_path)

        # Handle scanned PDFs separately.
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

            return {
                "status": "needs_ocr",
                "resume_id": resume_id
            }

        # Extract candidate information using spaCy.
        nlp_data = extract_candidate_information(
            pdf_data["extracted_text"]
        )

        # Save extracted information.
        profile.extracted_text = pdf_data["extracted_text"]
        profile.skills = nlp_data["skills"]
        profile.education = nlp_data["education"]
        profile.experience = nlp_data["experience"]
        profile.projects = nlp_data["projects"]
        profile.evidence_snippets = nlp_data["evidence_snippets"]
        profile.processing_status = "completed"
        profile.processing_error = None
        profile.processed_at = datetime.now(timezone.utc)

        db.commit()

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

        # Record the processing failure.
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

        # Ask Celery to retry the task.
        raise self.retry(exc=error)

    finally:
        # Release the advisory lock using the same connection.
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

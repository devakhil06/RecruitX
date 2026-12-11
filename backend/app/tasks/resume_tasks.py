
from datetime import datetime, timezone

from app.celery_app import celery_app
from app.database import SessionLocal
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.services.resume_parser import extract_pdf_text
from app.services.resume_nlp import extract_candidate_information


@celery_app.task(name="app.tasks.resume_tasks.process_resume")
def process_resume(resume_id: int):
    db = SessionLocal()

    try:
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

        return {
            "status": "failed",
            "resume_id": resume_id,
            "error": str(error)
        }

    finally:
        db.close()

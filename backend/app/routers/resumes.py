import logging
from pathlib import Path
from uuid import uuid4
import json

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.user import User
from app.routers.auth import require_role
from app.schemas.resume import (
    EducationConfirmationUpdate,
    ProjectUpdate,
    SkillUpdate,
)
from app.models.outbox_event import OutboxEvent

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/resumes",
    tags=["Resumes"],
)

# Maximum permitted resume size: 5 MB
MAX_FILE_SIZE = 5 * 1024 * 1024

# Store uploaded PDFs inside backend/uploads/resumes
UPLOAD_DIR = (
    Path(__file__).resolve().parents[2]
    / "uploads"
    / "resumes"
)

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)



@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    # Check PDF extension
    original_filename = (file.filename or "").strip()

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    # Read a maximum of 5 MB + 1 byte
    file_content = await file.read(MAX_FILE_SIZE + 1)

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB"
        )

    # Verify PDF signature
    if not file_content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    stored_filename = f"{uuid4().hex}.pdf"
    file_path = UPLOAD_DIR / stored_filename

    safe_original_filename = (
        original_filename.replace("\\", "/").split("/")[-1][:255]
    )

    try:
        # Save PDF
        file_path.write_bytes(file_content)

        new_resume = Resume(
            user_id=current_user.id,
            original_filename=safe_original_filename,
            stored_filename=stored_filename,
            file_path=str(file_path),
            content_type="application/pdf"
        )

        db.add(new_resume)
        db.flush()

        # Create pending profile
        new_profile = ResumeProfile(
            resume_id=new_resume.id,
            processing_status="pending"
        )

        db.add(new_profile)

        # Create outbox event in the same transaction
        outbox_event = OutboxEvent(
            event_type="resume.uploaded",
            payload=json.dumps({
                "resume_id": new_resume.id
            }),
            status="pending"
        )

        db.add(outbox_event)

        # Save resume, profile, and event together
        db.commit()
        db.refresh(new_resume)

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        logger.exception("Resume upload failed")

        raise HTTPException(
            status_code=500,
            detail="Resume upload failed"
        )

    finally:
        await file.close()

    # Queue background processing AFTER database commit
    task_queued = False
    task_id = None

    try:
        task_result = celery_app.send_task(
            "app.tasks.resume_tasks.process_resume",
            args=[new_resume.id]
        )

        task_id = task_result.id
        task_queued = True

    except Exception:
        logger.exception(
            "Resume uploaded, but background processing could not be queued"
        )

    return {
        "message": "Resume uploaded successfully",
        "resume": {
            "id": new_resume.id,
            "filename": new_resume.original_filename,
            "uploaded_at": new_resume.uploaded_at
        },
        "processing_status": "pending",
        "task_queued": task_queued,
        "task_id": task_id
    }



@router.get("/my-resume")
def get_my_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="No resume uploaded yet"
        )

    return {
        "id": resume.id,
        "filename": resume.original_filename,
        "uploaded_at": resume.uploaded_at,
        "content_type": resume.content_type
    }
    
@router.put("/my-profile/projects")
def update_my_projects(
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    result = (
        db.query(Resume, ResumeProfile)
        .join(
            ResumeProfile,
            Resume.id == ResumeProfile.resume_id
        )
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="No resume profile found"
        )

    resume, profile = result

    if profile.processing_status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Resume processing is not completed"
        )

    profile.projects = [
        project.model_dump()
        for project in project_data.projects
    ]

    try:
        db.commit()
        db.refresh(profile)
    except Exception:
        db.rollback()
        logger.exception("Failed to update candidate projects")
        raise HTTPException(
            status_code=500,
            detail="Unable to save project changes"
        )

    return {
        "message": "Projects updated successfully",
        "projects": profile.projects
    }

@router.put("/my-profile/skills")
def update_my_skills(
    skill_data: SkillUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    result = (
        db.query(Resume, ResumeProfile)
        .join(
            ResumeProfile,
            Resume.id == ResumeProfile.resume_id
        )
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="No resume profile found"
        )

    resume, profile = result

    if profile.processing_status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Resume processing is not completed"
        )

    profile.skills = [
        skill.model_dump()
        for skill in skill_data.skills
    ]

    try:
        db.commit()
        db.refresh(profile)
    except Exception:
        db.rollback()
        logger.exception("Failed to update candidate skills")
        raise HTTPException(
            status_code=500,
            detail="Unable to save skill changes"
        )

    return {
        "message": "Skills updated successfully",
        "skills": profile.skills
    }

@router.put("/my-profile/education-confirmation")
def update_education_confirmation(
    confirmation_data: EducationConfirmationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    result = (
        db.query(Resume, ResumeProfile)
        .join(
            ResumeProfile,
            Resume.id == ResumeProfile.resume_id
        )
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="No resume profile found"
        )

    resume, profile = result

    if profile.processing_status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Resume processing is not completed"
        )

    profile.education_confirmed = confirmation_data.confirmed

    try:
        db.commit()
        db.refresh(profile)
    except Exception:
        db.rollback()
        logger.exception("Failed to update education confirmation")
        raise HTTPException(
            status_code=500,
            detail="Unable to save education confirmation"
        )

    return {
        "message": "Education confirmation updated successfully",
        "education_confirmed": profile.education_confirmed
    }

@router.get("/download")
def download_my_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="No resume uploaded yet"
        )

    file_path = Path(resume.file_path)

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Resume file not found"
        )

    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=resume.original_filename
    )
    

@router.get("/my-profile")
def get_my_resume_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    result = (
        db.query(Resume, ResumeProfile)
        .join(
            ResumeProfile,
            Resume.id == ResumeProfile.resume_id
        )
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="No resume profile found"
        )

    resume, profile = result

    return {
        "resume_id": resume.id,
        "filename": resume.original_filename,
        "processing_status": profile.processing_status,
        "skills": profile.skills or [],
        "education": profile.education or [],
        "education_confirmed": profile.education_confirmed,
        "experience": profile.experience or [],
        "projects": profile.projects or [],
        "evidence_snippets": profile.evidence_snippets or [],
        "processing_error": profile.processing_error,
        "processed_at": profile.processed_at
    }

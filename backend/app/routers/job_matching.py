
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.job import Job
from app.models.user import User
from app.routers.auth import require_role
from app.services.job_matching import calculate_job_match


router = APIRouter(
    prefix="/api/v1/job-matching",
    tags=["Job Matching"]
)


@router.get("/recommendations")
def get_job_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    # Retrieve the candidate's latest resume and profile.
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
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Please upload a resume before viewing job recommendations"
        )

    resume, profile = result

    # Matching requires a completely processed resume.
    if profile.processing_status != "completed":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Resume processing is not completed yet"
        )

    # Prepare the candidate profile for matching.
    candidate_profile = {
        "skills": profile.skills or [],
        "projects": profile.projects or [],
        "experience": profile.experience or []
    }

    # Retrieve jobs created by recruiters.
    jobs = (
        db.query(Job)
        .order_by(Job.created_at.desc())
        .all()
    )

    recommendations = []

    for job in jobs:
        job_data = {
            "required_skills": job.required_skills or []
        }

        match_result = calculate_job_match(
            candidate_profile,
            job_data
        )

        recommendations.append({
            "job_id": job.id,
            "title": job.title,
            "company_name": job.company_name,
            "description": job.description,
            "required_skills": job.required_skills,
            "experience_required": job.experience_required,
            "qualification": job.qualification,
            "assessment_type": job.assessment_type,
            "difficulty": job.difficulty,
            "duration": job.duration,
            **match_result
        })

    return {
        "resume_id": resume.id,
        "processing_status": profile.processing_status,
        "total_jobs": len(recommendations),
        "recommendations": recommendations
    }

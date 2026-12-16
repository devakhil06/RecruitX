
import json
import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.interview_config import InterviewConfig
from app.models.assessment_rubric import AssessmentRubric
from app.models.outbox_event import OutboxEvent
from app.models.user import User
from app.routers.auth import require_role
from app.schemas.job import JobCreate, JobUpdate, JobResponse
from app.services.email_templates import candidate_invitation


router = APIRouter(
    prefix="/api/v1/jobs",
    tags=["Jobs"]
)


@router.post(
    "",
    response_model=JobResponse,
    status_code=status.HTTP_201_CREATED
)
def create_job(
    job_data: JobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = Job(
        **job_data.model_dump(),
        recruiter_id=current_user.id
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return job


@router.get(
    "",
    response_model=list[JobResponse]
)
def get_my_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    return (
        db.query(Job)
        .filter(Job.recruiter_id == current_user.id)
        .order_by(Job.created_at.desc())
        .all()
    )


@router.post("/{job_id}/compile-ai-config")
def compile_ai_config(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    description_used = bool(job.description and job.description.strip())

    if not description_used:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description is required to compile configuration"
        )

    categories = [
        "Technical Knowledge",
        "Problem Solving",
        "Project Understanding",
        "Communication",
        "Confidence"
    ]

    weights = [30, 25, 20, 15, 10]

    difficulty = (
        job.difficulty
        if job.difficulty in {"Easy", "Medium", "Hard"}
        else "Medium"
    )

    duration_match = re.search(r"\d+", str(job.duration))
    duration = int(duration_match.group()) if duration_match else 45
    duration = max(15, min(duration, 60))

    interview_criteria = [
        {"name": name, "weight": weight}
        for name, weight in zip(categories, weights)
    ]

    rubric_names = [
        "Required Skill Proficiency",
        "Problem Solving",
        "Project Experience",
        "Communication",
        "Role Suitability"
    ]

    rubric_criteria = [
        {"name": name, "weight": weight}
        for name, weight in zip(rubric_names, weights)
    ]

    interview_config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if interview_config is None:
        interview_config = InterviewConfig(job_id=job_id)
        db.add(interview_config)

    interview_config.difficulty = difficulty
    interview_config.tone = "Professional"
    interview_config.duration = duration
    interview_config.categories = categories
    interview_config.criteria = interview_criteria

    rubric = db.query(AssessmentRubric).filter(
        AssessmentRubric.job_id == job_id
    ).first()

    if rubric is None:
        rubric = AssessmentRubric(job_id=job_id)
        db.add(rubric)

    rubric.criteria = rubric_criteria

    try:
        db.commit()
        db.refresh(interview_config)
        db.refresh(rubric)

    except Exception:
        db.rollback()
        raise

    return {
        "status": "compiled",
        "message": "Interview configuration and assessment rubric generated successfully",
        "job_id": job.id,
        "job_title": job.title,
        "required_skills": job.required_skills,
        "description_used": description_used,
        "interview_configuration": {
            "difficulty": interview_config.difficulty,
            "tone": interview_config.tone,
            "duration": interview_config.duration,
            "categories": interview_config.categories,
            "criteria": interview_config.criteria
        },
        "assessment_rubric": {
            "criteria": rubric.criteria
        }
    }


@router.post("/{job_id}/candidates/{candidate_id}/invite")
def invite_candidate(
    job_id: int,
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    candidate = db.query(User).filter(
        User.id == candidate_id,
        User.role == "candidate",
        User.is_active.is_(True)
    ).first()

    if candidate is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active candidate not found"
        )

    selection = db.query(JobSelection).filter(
        JobSelection.candidate_id == candidate_id,
        JobSelection.job_id == job_id,
        JobSelection.selection_status == "selected"
    ).first()

    if selection is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Candidate has not selected this job"
        )

    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Configure the interview before inviting candidates"
        )

    invitation_key = f"job:{job_id}:candidate:{candidate_id}"

    existing_invitation = db.query(OutboxEvent).filter(
        OutboxEvent.event_type == "email.send",
        OutboxEvent.payload.contains(invitation_key)
    ).first()

    if existing_invitation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An invitation has already been queued for this candidate"
        )

    subject, body = candidate_invitation(
        candidate_name=candidate.full_name,
        job_title=job.title,
        company_name=job.company_name
    )

    event = OutboxEvent(
        event_type="email.send",
        payload=json.dumps({
            "to_email": candidate.email,
            "subject": subject,
            "body": body,
            "invitation_key": invitation_key
        }),
        status="pending"
    )

    try:
        db.add(event)
        db.commit()
        db.refresh(event)

    except Exception:
        db.rollback()
        raise

    return {
        "status": "invitation_queued",
        "message": "Candidate invitation queued successfully",
        "candidate_id": candidate.id,
        "job_id": job.id,
        "event_id": str(event.event_id)
    }


@router.get(
    "/{job_id}",
    response_model=JobResponse
)
def get_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    return job


@router.put(
    "/{job_id}",
    response_model=JobResponse
)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    for field, value in job_data.model_dump().items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)

    return job


@router.delete("/{job_id}")
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    pending_events = (
        db.query(OutboxEvent)
        .filter(
            OutboxEvent.event_type == "email.send",
            OutboxEvent.status == "pending"
        )
        .with_for_update()
        .all()
    )

    cancelled_events = 0
    invitation_prefix = f"job:{job_id}:candidate:"

    for event in pending_events:
        try:
            payload = json.loads(event.payload)
        except (json.JSONDecodeError, TypeError):
            continue

        invitation_key = payload.get("invitation_key")

        is_job_invitation = (
            isinstance(invitation_key, str)
            and invitation_key.startswith(invitation_prefix)
        )

        is_job_reminder = (
            payload.get("email_type") == "interview_reminder"
            and payload.get("job_id") == job_id
        )

        if is_job_invitation or is_job_reminder:
            event.status = "cancelled"
            event.next_attempt_at = None
            event.last_error = (
                "Cancelled because the associated job was deleted."
            )
            cancelled_events += 1

    try:
        db.delete(job)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "status": "deleted",
        "message": "Job deleted successfully",
        "job_id": job_id,
        "cancelled_pending_notifications": cancelled_events
    }

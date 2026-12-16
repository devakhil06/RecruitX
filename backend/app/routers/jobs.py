
import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.interview_config import InterviewConfig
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


@router.post("/{job_id}/candidates/{candidate_id}/invite")
def invite_candidate(
    job_id: int,
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    # Verify that this job belongs to the recruiter.
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    # Verify that the candidate exists and is active.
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

    # Verify that the candidate selected this job.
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

    # Verify that the recruiter configured the interview.
    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Configure the interview before inviting candidates"
        )

    # Create a stable key to identify this invitation.
    invitation_key = f"job:{job_id}:candidate:{candidate_id}"

    # Prevent ordinary repeat invitation requests.
    existing_invitation = db.query(OutboxEvent).filter(
        OutboxEvent.event_type == "email.send",
        OutboxEvent.payload.contains(invitation_key)
    ).first()

    if existing_invitation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An invitation has already been queued for this candidate"
        )

    # Prepare the invitation email.
    subject, body = candidate_invitation(
        candidate_name=candidate.full_name,
        job_title=job.title,
        company_name=job.company_name
    )

    # Save the email event in the transactional outbox.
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
    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.recruiter_id == current_user.id
        )
        .first()
    )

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
    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.recruiter_id == current_user.id
        )
        .first()
    )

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

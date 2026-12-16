
import json
import os
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from livekit import api

from app.database import get_db
from app.models.user import User
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.interview_config import InterviewConfig
from app.models.outbox_event import OutboxEvent
from app.routers.auth import require_role
from app.services.email_templates import interview_link_notification


router = APIRouter(
    prefix="/api/v1/interviews",
    tags=["Interviews"]
)


class InterviewTokenRequest(BaseModel):
    room_name: str = Field(
        min_length=1,
        max_length=100,
        pattern=r"^[A-Za-z0-9_-]+$"
    )
    job_id: int = Field(gt=0)


class InterviewScheduleRequest(BaseModel):
    scheduled_at: datetime

    @field_validator("scheduled_at")
    @classmethod
    def validate_scheduled_at(cls, value):
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError(
                "Interview date and time must include a timezone"
            )

        if value <= datetime.now(timezone.utc):
            raise ValueError(
                "Interview must be scheduled for a future date and time"
            )

        return value


@router.post(
    "/{job_id}/candidates/{candidate_id}/schedule"
)
def schedule_candidate_interview(
    job_id: int,
    candidate_id: int,
    request: InterviewScheduleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    # 1. Verify recruiter owns this job.
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    # 2. Verify candidate exists and is active.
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

    # 3. Verify candidate has selected this job.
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

    # 4. Verify interview configuration exists.
    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Configure the interview before scheduling"
        )

    # 5. Save the interview schedule in UTC.
    selection.scheduled_interview_at = (
        request.scheduled_at.astimezone(timezone.utc)
    )

    # Reset reminder status when scheduling or rescheduling.
    selection.reminder_sent_at = None

    try:
        db.commit()
        db.refresh(selection)

    except Exception:
        db.rollback()
        raise

    return {
        "status": "interview_scheduled",
        "message": "Interview scheduled successfully",
        "candidate_id": candidate.id,
        "job_id": job.id,
        "scheduled_interview_at": (
            selection.scheduled_interview_at.isoformat()
        ),
        "reminder_sent_at": None
    }


@router.post(
    "/{job_id}/candidates/{candidate_id}/notify"
)
def notify_candidate_interview_link(
    job_id: int,
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    # 1. Verify recruiter owns this job.
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    # 2. Verify candidate exists and is active.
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

    # 3. Verify candidate has selected this job.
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

    # 4. Verify interview configuration exists.
    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Configure the interview before sending the interview link"
        )

    # 5. Build the candidate preparation page URL.
    frontend_base_url = os.getenv(
        "FRONTEND_BASE_URL",
        "http://localhost:5173"
    ).rstrip("/")

    interview_url = (
        f"{frontend_base_url}/candidate/interview-preparation/{job_id}"
    )

    # 6. Prevent ordinary duplicate notification requests.
    notification_key = (
        f"interview-link:job:{job_id}:candidate:{candidate_id}"
    )

    existing_notification = db.query(OutboxEvent).filter(
        OutboxEvent.event_type == "email.send",
        OutboxEvent.payload.contains(notification_key)
    ).first()

    if existing_notification:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Interview link notification has already been queued"
        )

    # 7. Generate the email using the existing template.
    subject, body = interview_link_notification(
        candidate_name=candidate.full_name,
        job_title=job.title,
        interview_url=interview_url
    )

    # 8. Store the email in the transactional outbox.
    event = OutboxEvent(
        event_type="email.send",
        payload=json.dumps({
            "to_email": candidate.email,
            "subject": subject,
            "body": body,
            "notification_key": notification_key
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
        "status": "interview_link_queued",
        "message": "Interview link notification queued successfully",
        "candidate_id": candidate.id,
        "job_id": job.id,
        "interview_url": interview_url,
        "event_id": str(event.event_id)
    }


@router.post("/token")
def generate_interview_token(
    request: InterviewTokenRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    selection = db.query(JobSelection).filter(
        JobSelection.candidate_id == current_user.id,
        JobSelection.job_id == request.job_id,
        JobSelection.selection_status == "selected"
    ).first()

    if selection is None:
        raise HTTPException(
            status_code=403,
            detail="You must select this job before starting the interview."
        )

    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == request.job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=404,
            detail="Interview configuration not found."
        )

    livekit_url = os.getenv("LIVEKIT_URL")
    api_key = os.getenv("LIVEKIT_API_KEY")
    api_secret = os.getenv("LIVEKIT_API_SECRET")

    if not livekit_url or not api_key or not api_secret:
        raise HTTPException(
            status_code=500,
            detail="LiveKit configuration is missing"
        )

    token = (
        api.AccessToken(api_key, api_secret)
        .with_identity(str(current_user.id))
        .with_name(current_user.full_name)
        .with_grants(
            api.VideoGrants(
                room_join=True,
                room=request.room_name
            )
        )
        .to_jwt()
    )

    return {
        "server_url": livekit_url,
        "participant_identity": str(current_user.id),
        "participant_name": current_user.full_name,
        "room_name": request.room_name,
        "token": token
    }

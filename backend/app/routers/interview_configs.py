
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.interview_config import InterviewConfig
from app.models.user import User
from app.routers.auth import require_role
from app.schemas.interview_config import (
    InterviewConfigCreate,
    InterviewConfigResponse,
)

router = APIRouter(
    prefix="/api/v1/interview-configs",
    tags=["Interview Configurations"],
)


@router.get("/{job_id}", response_model=InterviewConfigResponse)
def get_interview_config(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter")),
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id,
    ).first()

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=404,
            detail="Interview configuration not found",
        )

    return config


@router.put("/{job_id}", response_model=InterviewConfigResponse)
def save_interview_config(
    job_id: int,
    config_data: InterviewConfigCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter")),
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id,
    ).first()

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    config_values = config_data.model_dump()

    if config is None:
        config = InterviewConfig(
            job_id=job_id,
            **config_values,
        )
        db.add(config)
    else:
        for field, value in config_values.items():
            setattr(config, field, value)

    db.commit()
    db.refresh(config)

    return config


@router.get(
    "/candidate/{job_id}",
    response_model=InterviewConfigResponse,
)
def get_candidate_interview_config(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate")),
):
    selection = db.query(JobSelection).filter(
        JobSelection.candidate_id == current_user.id,
        JobSelection.job_id == job_id,
        JobSelection.selection_status == "selected",
    ).first()

    if selection is None:
        raise HTTPException(
            status_code=403,
            detail="You must select this job before accessing its interview configuration.",
        )

    config = db.query(InterviewConfig).filter(
        InterviewConfig.job_id == job_id
    ).first()

    if config is None:
        raise HTTPException(
            status_code=404,
            detail="Interview configuration not found",
        )

    return config

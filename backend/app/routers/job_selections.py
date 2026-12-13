
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.user import User
from app.routers.auth import require_role
from app.schemas.job_selection import (
    JobSelectionCreate,
    JobSelectionResponse,
)


router = APIRouter(
    prefix="/api/v1/job-selections",
    tags=["Job Selections"]
)


@router.post(
    "",
    response_model=JobSelectionResponse,
    status_code=status.HTTP_201_CREATED
)
def select_job(
    selection_data: JobSelectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    job = (
        db.query(Job)
        .filter(Job.id == selection_data.job_id)
        .first()
    )

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    existing_selection = (
        db.query(JobSelection)
        .filter(
            JobSelection.candidate_id == current_user.id,
            JobSelection.job_id == selection_data.job_id
        )
        .first()
    )

    if existing_selection:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already selected this job"
        )

    selection = JobSelection(
        candidate_id=current_user.id,
        job_id=selection_data.job_id,
        selection_status="selected"
    )

    db.add(selection)

    try:
        db.commit()
        db.refresh(selection)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This job has already been selected"
        )

    return selection


@router.get(
    "",
    response_model=list[JobSelectionResponse]
)
def get_my_selected_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    selections = (
        db.query(JobSelection)
        .filter(JobSelection.candidate_id == current_user.id)
        .order_by(JobSelection.created_at.desc())
        .all()
    )

    return selections

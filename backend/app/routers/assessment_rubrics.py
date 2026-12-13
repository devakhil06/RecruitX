
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.job import Job
from app.models.assessment_rubric import AssessmentRubric
from app.models.user import User
from app.routers.auth import require_role
from app.schemas.assessment_rubric import (
    AssessmentRubricCreate,
    AssessmentRubricResponse,
)

router = APIRouter(
    prefix="/api/v1/assessment-rubrics",
    tags=["Assessment Rubrics"],
)


@router.get("/{job_id}", response_model=AssessmentRubricResponse)
def get_assessment_rubric(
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

    rubric = db.query(AssessmentRubric).filter(
        AssessmentRubric.job_id == job_id
    ).first()

    if rubric is None:
        raise HTTPException(status_code=404, detail="Assessment rubric not found")

    return rubric


@router.put("/{job_id}", response_model=AssessmentRubricResponse)
def save_assessment_rubric(
    job_id: int,
    rubric_data: AssessmentRubricCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter")),
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.recruiter_id == current_user.id,
    ).first()

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    rubric = db.query(AssessmentRubric).filter(
        AssessmentRubric.job_id == job_id
    ).first()

    criteria = [
        item.model_dump()
        for item in rubric_data.criteria
    ]

    if rubric is None:
        rubric = AssessmentRubric(
            job_id=job_id,
            criteria=criteria,
        )
        db.add(rubric)
    else:
        rubric.criteria = criteria

    db.commit()
    db.refresh(rubric)

    return rubric

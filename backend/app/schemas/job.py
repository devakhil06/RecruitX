from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    company_name: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=10)

    required_skills: list[str] = Field(min_length=1)

    experience_required: str
    qualification: str

    assessment_type: str
    difficulty: str
    duration: str


class JobUpdate(JobCreate):
    pass


class JobResponse(JobCreate):
    id: int
    recruiter_id: int
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
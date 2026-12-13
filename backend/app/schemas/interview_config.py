
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class InterviewCriterion(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    weight: int = Field(ge=0, le=100)


class InterviewConfigCreate(BaseModel):
    difficulty: str = Field(pattern=r"^(Easy|Medium|Hard)$")
    tone: str = Field(pattern=r"^(Professional|Friendly|Formal)$")
    duration: int = Field(ge=15, le=60)

    categories: list[str] = Field(min_length=1)
    criteria: list[InterviewCriterion] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_configuration(self):
        allowed_categories = {
            "Technical Knowledge",
            "Problem Solving",
            "Project Understanding",
            "Communication",
            "Confidence",
        }

        if len(set(self.categories)) != len(self.categories):
            raise ValueError("Duplicate question categories are not allowed.")

        if not set(self.categories).issubset(allowed_categories):
            raise ValueError("Invalid question category.")

        criterion_names = [item.name for item in self.criteria]

        if len(set(criterion_names)) != len(criterion_names):
            raise ValueError("Duplicate evaluation criteria are not allowed.")

        if set(criterion_names) != set(self.categories):
            raise ValueError(
                "Evaluation criteria must match the selected categories."
            )

        if sum(item.weight for item in self.criteria) != 100:
            raise ValueError("Total evaluation weightage must equal 100%.")

        return self


class InterviewConfigResponse(InterviewConfigCreate):
    id: int
    job_id: int
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

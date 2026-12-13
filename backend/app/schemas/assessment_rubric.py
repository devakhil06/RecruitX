
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class RubricCriterion(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    weight: int = Field(ge=0, le=100)


class AssessmentRubricCreate(BaseModel):
    criteria: list[RubricCriterion] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_total_weight(self):
        total = sum(item.weight for item in self.criteria)

        if total != 100:
            raise ValueError("Total rubric weightage must equal 100%.")

        return self


class AssessmentRubricResponse(BaseModel):
    id: int
    job_id: int
    criteria: list[RubricCriterion]
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

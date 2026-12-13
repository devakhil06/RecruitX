from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class JobSelectionCreate(BaseModel):
    job_id: int = Field(gt=0)


class JobSelectionResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    selection_status: str
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

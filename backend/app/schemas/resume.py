from pydantic import BaseModel, Field


class ProjectItem(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    technologies: list[str] = Field(min_length=1)
    confirmed: bool = False


class ProjectUpdate(BaseModel):
    projects: list[ProjectItem]
from pydantic import BaseModel, Field


class ProjectItem(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    technologies: list[str] = Field(min_length=1)
    confirmed: bool = False


class ProjectUpdate(BaseModel):
    projects: list[ProjectItem]
    
class SkillItem(BaseModel):
    name: str = Field(min_length=1)
    evidence: str
    confirmed: bool = False


class SkillUpdate(BaseModel):
    skills: list[SkillItem]
    
class EducationConfirmationUpdate(BaseModel):
    confirmed: bool
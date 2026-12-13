
from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    JSON,
    DateTime,
    UniqueConstraint,
)
from sqlalchemy.sql import func

from app.database import Base


class InterviewConfig(Base):
    __tablename__ = "interview_configs"

    __table_args__ = (
        UniqueConstraint(
            "job_id",
            name="uq_interview_config_job",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    job_id = Column(
        Integer,
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    difficulty = Column(String(20), nullable=False)
    tone = Column(String(30), nullable=False)
    duration = Column(Integer, nullable=False)

    categories = Column(JSON, nullable=False)
    criteria = Column(JSON, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

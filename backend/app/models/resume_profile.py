
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    JSON,
    Boolean,
)
from sqlalchemy.sql import func

from app.database import Base


class ResumeProfile(Base):
    __tablename__ = "resume_profiles"

    id = Column(Integer, primary_key=True, index=True)

    # Each uploaded resume has its own extracted profile.
    resume_id = Column(
        Integer,
        ForeignKey("resumes.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    # Original text extracted from the PDF.
    extracted_text = Column(Text, nullable=True)

    # Structured information extracted using NLP.
    skills = Column(JSON, nullable=True)
    education = Column(JSON, nullable=True)
    education_confirmed = Column(
        Boolean,
        nullable=False,
        default=False,
    )
    experience = Column(JSON, nullable=True)
    projects = Column(JSON, nullable=True)

    # Original text snippets supporting extracted claims.
    evidence_snippets = Column(JSON, nullable=True)

    # pending, completed or failed
    processing_status = Column(
        String(20),
        nullable=False,
        default="pending",
    )

    processing_error = Column(Text, nullable=True)

    processed_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

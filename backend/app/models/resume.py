
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    original_filename = Column(String(255), nullable=False)

    stored_filename = Column(
        String(255),
        unique=True,
        nullable=False
    )

    file_path = Column(String(500), nullable=False)

    content_type = Column(
        String(100),
        nullable=False,
        default="application/pdf"
    )

    uploaded_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

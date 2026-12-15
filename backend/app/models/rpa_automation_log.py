
from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class RPAAutomationLog(Base):
    __tablename__ = "rpa_automation_logs"

    id = Column(Integer, primary_key=True, index=True)

    task_type = Column(String(100), nullable=False)

    entity_type = Column(String(100), nullable=True)

    entity_id = Column(Integer, nullable=True)

    status = Column(
        String(30),
        nullable=False,
        default="pending"
    )

    attempts = Column(Integer, nullable=False, default=0)

    started_at = Column(DateTime(timezone=True), nullable=True)

    completed_at = Column(DateTime(timezone=True), nullable=True)

    error_message = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

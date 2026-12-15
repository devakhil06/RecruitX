
import uuid

from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base


class OutboxEvent(Base):
    __tablename__ = "outbox_events"

    id = Column(Integer, primary_key=True, index=True)

    event_id = Column(
        UUID(as_uuid=True),
        unique=True,
        nullable=False,
        default=uuid.uuid4
    )

    event_type = Column(String(150), nullable=False)

    payload = Column(Text, nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="pending"
    )

    attempts = Column(Integer, nullable=False, default=0)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    next_attempt_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    processed_at = Column(DateTime(timezone=True), nullable=True)

    last_error = Column(Text, nullable=True)

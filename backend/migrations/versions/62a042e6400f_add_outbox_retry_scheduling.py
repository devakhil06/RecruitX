
"""add outbox retry scheduling

Revision ID: 62a042e6400f
Revises: 5f598b17d010
"""

from alembic import op
import sqlalchemy as sa


revision = "62a042e6400f"
down_revision = "5f598b17d010"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "outbox_events",
        sa.Column(
            "next_attempt_at",
            sa.DateTime(timezone=True),
            nullable=True,
        ),
    )


def downgrade() -> None:
    op.drop_column("outbox_events", "next_attempt_at")

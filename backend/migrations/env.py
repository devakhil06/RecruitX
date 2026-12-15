
import os
from logging.config import fileConfig

from dotenv import load_dotenv
from sqlalchemy import engine_from_config, pool
from alembic import context

# Load environment variables from backend/.env
load_dotenv()

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Import the existing RecruitX database configuration.
from app.database import Base, DATABASE_URL

# Import every model so SQLAlchemy registers all tables.
from app.models.user import User
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.assessment_rubric import AssessmentRubric
from app.models.interview_config import InterviewConfig
from app.models.rpa_automation_log import RPAAutomationLog
from app.models.outbox_event import OutboxEvent

# Register metadata for Alembic autogeneration.
target_metadata = Base.metadata

# Use the DATABASE_URL from the existing .env file.
if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing from backend/.env")

config.set_main_option(
    "sqlalchemy.url",
    DATABASE_URL.replace("%", "%%")
)


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()

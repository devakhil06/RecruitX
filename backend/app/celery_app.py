
import os

from celery import Celery
from dotenv import load_dotenv

load_dotenv()

REDIS_URL = os.getenv(
    "REDIS_URL",
    "redis://localhost:6379/0"
)

VISIBILITY_TIMEOUT = 3600

celery_app = Celery(
    "recruitx",
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=[
        "app.tasks.resume_tasks",
        "app.tasks.outbox_tasks",
        "app.tasks.email_tasks",
        "app.tasks.interview_reminder_tasks",
        "app.tasks.interview_reminder_email_tasks",
    ]
)

celery_app.conf.update(
    # Serialization
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",

    # Timezone
    timezone="Asia/Kolkata",
    enable_utc=True,

    # Task execution and recovery
    task_track_started=True,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,

    # Redis visibility timeout
    broker_transport_options={
        "visibility_timeout": VISIBILITY_TIMEOUT,
    },
    result_backend_transport_options={
        "visibility_timeout": VISIBILITY_TIMEOUT,
    },
    visibility_timeout=VISIBILITY_TIMEOUT,

    # Broker connection recovery
    broker_connection_retry_on_startup=True,

    # Retry temporary task publishing failures
    task_publish_retry=True,
    task_publish_retry_policy={
        "max_retries": 5,
        "interval_start": 0.2,
        "interval_step": 0.5,
        "interval_max": 2.0,
    },

    # Periodic outbox dispatcher
    beat_schedule={
        "dispatch-pending-outbox-events": {
            "task": "app.tasks.outbox_tasks.dispatch_pending_events",
            "schedule": 15.0,
        },
        "send-interview-reminders": {
            "task": "app.tasks.interview_reminder_tasks.send_interview_reminders",
            "schedule": 60.0,
        },
    }
)

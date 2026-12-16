
from app.celery_app import celery_app, VISIBILITY_TIMEOUT


def test_celery_broker_and_backend_are_configured():
    assert celery_app.conf.broker_url
    assert celery_app.conf.result_backend


def test_celery_uses_json_serialization():
    assert celery_app.conf.task_serializer == "json"
    assert celery_app.conf.result_serializer == "json"
    assert celery_app.conf.accept_content == ["json"]


def test_celery_timezone_is_india():
    assert celery_app.conf.timezone == "Asia/Kolkata"
    assert celery_app.conf.enable_utc is True


def test_celery_task_recovery_settings():
    assert celery_app.conf.task_acks_late is True
    assert celery_app.conf.task_reject_on_worker_lost is True
    assert celery_app.conf.worker_prefetch_multiplier == 1


def test_celery_visibility_timeout():
    assert VISIBILITY_TIMEOUT == 3600
    assert celery_app.conf.visibility_timeout == 3600


def test_periodic_outbox_dispatch_is_configured():
    schedule = celery_app.conf.beat_schedule

    assert "dispatch-pending-outbox-events" in schedule
    assert (
        schedule["dispatch-pending-outbox-events"]["task"]
        == "app.tasks.outbox_tasks.dispatch_pending_events"
    )
    assert schedule["dispatch-pending-outbox-events"]["schedule"] == 15.0


def test_periodic_interview_reminders_are_configured():
    schedule = celery_app.conf.beat_schedule

    assert "send-interview-reminders" in schedule
    assert (
        schedule["send-interview-reminders"]["task"]
        == "app.tasks.interview_reminder_tasks.send_interview_reminders"
    )
    assert schedule["send-interview-reminders"]["schedule"] == 60.0

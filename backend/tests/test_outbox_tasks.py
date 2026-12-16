
import json

from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy.orm import Session

from app.models.outbox_event import OutboxEvent
from app.tasks import outbox_tasks


def make_session(db_connection):
    return Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint",
    )


def configure_task_database(monkeypatch, db_connection):
    def session_factory():
        return make_session(db_connection)

    monkeypatch.setattr(
        outbox_tasks,
        "SessionLocal",
        session_factory,
    )


def create_event(
    db_connection,
    event_type="email.send",
    payload=None,
    attempts=0,
    next_attempt_at=None,
):
    db = make_session(db_connection)

    try:
        event = OutboxEvent(
            event_type=event_type,
            payload=json.dumps(
                payload if payload is not None else {
                    "to_email": "candidate@example.com",
                    "subject": "RecruitX Notification",
                    "body": "Test notification",
                }
            ),
            status="pending",
            attempts=attempts,
            next_attempt_at=next_attempt_at,
        )

        db.add(event)
        db.commit()
        db.refresh(event)

        return event.id

    finally:
        db.close()


def get_event(db_connection, event_id):
    db = make_session(db_connection)

    try:
        return db.query(OutboxEvent).filter(
            OutboxEvent.id == event_id
        ).first()

    finally:
        db.close()


@pytest.mark.parametrize(
    "attempts, expected_delay",
    [
        (1, 15),
        (2, 30),
        (3, 60),
        (4, 120),
        (5, 240),
        (10, 300),
    ],
)
def test_calculate_retry_delay(attempts, expected_delay):
    assert (
        outbox_tasks.calculate_retry_delay(attempts)
        == expected_delay
    )


def test_dispatch_email_event_successfully(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    event_id = create_event(db_connection)

    published_tasks = []

    def fake_send_task(name, args=None, task_id=None):
        published_tasks.append({
            "name": name,
            "args": args,
            "task_id": task_id,
        })

    monkeypatch.setattr(
        outbox_tasks.celery_app,
        "send_task",
        fake_send_task,
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result == {
        "status": "completed",
        "dispatched": 1,
        "failed": 0,
    }

    assert event.status == "published"
    assert event.attempts == 1
    assert event.processed_at is not None
    assert event.next_attempt_at is None

    assert len(published_tasks) == 1
    assert published_tasks[0]["name"] == (
        "app.tasks.email_tasks.send_email_task"
    )


def test_dispatch_resume_uploaded_event(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    event_id = create_event(
        db_connection,
        event_type="resume.uploaded",
        payload={"resume_id": 123},
    )

    published_tasks = []

    monkeypatch.setattr(
        outbox_tasks.celery_app,
        "send_task",
        lambda name, args=None, task_id=None: (
            published_tasks.append((name, args, task_id))
        ),
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result["dispatched"] == 1
    assert result["failed"] == 0
    assert event.status == "published"

    assert published_tasks[0][0] == (
        "app.tasks.resume_tasks.process_resume"
    )
    assert published_tasks[0][1] == [123]
    assert published_tasks[0][2] == str(event.event_id)


def test_invalid_email_event_is_retried(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    event_id = create_event(
        db_connection,
        payload={
            "to_email": "",
            "subject": "Test",
            "body": "Test",
        },
    )

    monkeypatch.setattr(
        outbox_tasks.celery_app,
        "send_task",
        lambda *args, **kwargs: None,
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result["dispatched"] == 0
    assert result["failed"] == 1

    assert event.status == "pending"
    assert event.attempts == 1
    assert "missing or invalid fields" in event.last_error
    assert event.next_attempt_at is not None


def test_unsupported_event_type_is_retried(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    event_id = create_event(
        db_connection,
        event_type="unsupported.event",
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result["failed"] == 1
    assert event.status == "pending"
    assert event.attempts == 1
    assert "Unsupported event type" in event.last_error


def test_event_reaching_max_attempts_is_failed(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    event_id = create_event(
        db_connection,
        event_type="unsupported.event",
        attempts=4,
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result["failed"] == 1
    assert event.status == "failed"
    assert event.attempts == 5
    assert event.next_attempt_at is None
    assert event.last_error is not None


def test_future_retry_event_is_not_dispatched(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    event_id = create_event(
        db_connection,
        next_attempt_at=(
            datetime.now(timezone.utc) + timedelta(hours=1)
        ),
    )

    published_tasks = []

    monkeypatch.setattr(
        outbox_tasks.celery_app,
        "send_task",
        lambda *args, **kwargs: published_tasks.append(args),
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result["dispatched"] == 0
    assert result["failed"] == 0
    assert event.status == "pending"
    assert event.attempts == 0
    assert published_tasks == []


def test_dispatch_interview_reminder_email_event(
    db_connection,
    monkeypatch,
):
    configure_task_database(monkeypatch, db_connection)

    payload = {
        "email_type": "interview_reminder",
        "candidate_id": 10,
        "job_id": 20,
        "scheduled_at": "2026-12-17T10:00:00+05:30",
        "to_email": "candidate@example.com",
        "subject": "Interview Reminder",
        "body": "Your interview is approaching.",
    }

    event_id = create_event(
        db_connection,
        payload=payload,
    )

    published_tasks = []

    monkeypatch.setattr(
        outbox_tasks.celery_app,
        "send_task",
        lambda name, args=None, task_id=None: (
            published_tasks.append((name, args, task_id))
        ),
    )

    result = outbox_tasks.dispatch_pending_events.run()

    event = get_event(db_connection, event_id)

    assert result["dispatched"] == 1
    assert event.status == "published"

    assert published_tasks[0][0] == (
        "app.tasks.interview_reminder_email_tasks."
        "send_interview_reminder_email"
    )

    assert published_tasks[0][1] == [
        10,
        20,
        "2026-12-17T10:00:00+05:30",
        "candidate@example.com",
        "Interview Reminder",
        "Your interview is approaching.",
    ]

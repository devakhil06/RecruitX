import json

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.job_selection import JobSelection
from app.models.interview_config import InterviewConfig
from app.models.outbox_event import OutboxEvent


def register_user(client, email, role):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": f"Test {role.title()}",
            "email": email,
            "password": "TestPassword123!",
            "role": role
        }
    )
    assert response.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": "TestPassword123!"
        }
    )
    assert login.status_code == 200

    return {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }


def recruiter_headers(client):
    return register_user(
        client,
        "invitation_recruiter@example.com",
        "recruiter"
    )


def candidate_headers(client, email="invitation_candidate@example.com"):
    return register_user(client, email, "candidate")


def create_test_job(client, headers):
    response = client.post(
        "/api/v1/jobs",
        headers=headers,
        json={
            "title": "Python Backend Developer",
            "company_name": "RecruitX Technologies",
            "description": "Develop backend applications and REST APIs.",
            "required_skills": ["Python", "FastAPI", "PostgreSQL"],
            "experience_required": "0-1 Years",
            "qualification": "B.Tech",
            "assessment_type": "AI Interview",
            "difficulty": "Medium",
            "duration": "45 minutes"
        }
    )
    assert response.status_code == 201
    return response.json()["id"]


def prepare_candidate_for_invitation(
    db_connection,
    job_id,
    candidate_email,
    include_config=True
):
    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint"
    )

    try:
        candidate = db.query(User).filter(
            User.email == candidate_email
        ).first()

        assert candidate is not None

        selection = JobSelection(
            candidate_id=candidate.id,
            job_id=job_id,
            selection_status="selected"
        )
        db.add(selection)

        if include_config:
            config = InterviewConfig(
                job_id=job_id,
                difficulty="Medium",
                tone="Professional",
                duration=45,
                categories=[
                    "Technical Knowledge",
                    "Problem Solving",
                    "Project Understanding",
                    "Communication",
                    "Confidence"
                ],
                criteria=[
                    {"name": "Technical Knowledge", "weight": 30},
                    {"name": "Problem Solving", "weight": 25},
                    {"name": "Project Understanding", "weight": 20},
                    {"name": "Communication", "weight": 15},
                    {"name": "Confidence", "weight": 10}
                ]
            )
            db.add(config)

        db.commit()
        return candidate.id

    finally:
        db.close()


def test_invitation_rejected_when_candidate_not_selected(client, db_connection):
    recruiter = recruiter_headers(client)
    candidate = candidate_headers(client)

    job_id = create_test_job(client, recruiter)

    candidate_id = prepare_candidate_for_invitation(
        db_connection,
        job_id,
        "invitation_candidate@example.com",
        include_config=True
    )

    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint"
    )
    try:
        selection = db.query(JobSelection).filter(
            JobSelection.candidate_id == candidate_id,
            JobSelection.job_id == job_id
        ).first()
        db.delete(selection)
        db.commit()
    finally:
        db.close()

    response = client.post(
        f"/api/v1/jobs/{job_id}/candidates/{candidate_id}/invite",
        headers=recruiter
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Candidate has not selected this job"


def test_invitation_rejected_without_interview_config(client, db_connection):
    recruiter = recruiter_headers(client)
    candidate_headers(client)

    job_id = create_test_job(client, recruiter)

    candidate_id = prepare_candidate_for_invitation(
        db_connection,
        job_id,
        "invitation_candidate@example.com",
        include_config=False
    )

    response = client.post(
        f"/api/v1/jobs/{job_id}/candidates/{candidate_id}/invite",
        headers=recruiter
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Configure the interview before inviting candidates"
    )


def test_invitation_queued_successfully(client, db_connection):
    recruiter = recruiter_headers(client)
    candidate_headers(client)

    job_id = create_test_job(client, recruiter)

    candidate_id = prepare_candidate_for_invitation(
        db_connection,
        job_id,
        "invitation_candidate@example.com",
        include_config=True
    )

    response = client.post(
        f"/api/v1/jobs/{job_id}/candidates/{candidate_id}/invite",
        headers=recruiter
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "invitation_queued"
    assert data["candidate_id"] == candidate_id
    assert data["job_id"] == job_id
    assert data["event_id"]


def test_duplicate_invitation_rejected(client, db_connection):
    recruiter = recruiter_headers(client)
    candidate_headers(client)

    job_id = create_test_job(client, recruiter)

    candidate_id = prepare_candidate_for_invitation(
        db_connection,
        job_id,
        "invitation_candidate@example.com",
        include_config=True
    )

    first = client.post(
        f"/api/v1/jobs/{job_id}/candidates/{candidate_id}/invite",
        headers=recruiter
    )
    assert first.status_code == 200

    second = client.post(
        f"/api/v1/jobs/{job_id}/candidates/{candidate_id}/invite",
        headers=recruiter
    )

    assert second.status_code == 409
    assert second.json()["detail"] == (
        "An invitation has already been queued for this candidate"
    )


def test_invitation_rejected_for_missing_candidate(client):
    recruiter = recruiter_headers(client)
    job_id = create_test_job(client, recruiter)

    response = client.post(
        f"/api/v1/jobs/{job_id}/candidates/999999/invite",
        headers=recruiter
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Active candidate not found"


def test_other_recruiter_cannot_invite_for_job(client):
    owner = register_user(
        client,
        "invitation_owner@example.com",
        "recruiter"
    )
    other = register_user(
        client,
        "invitation_other@example.com",
        "recruiter"
    )
    job_id = create_test_job(client, owner)

    response = client.post(
        f"/api/v1/jobs/{job_id}/candidates/999999/invite",
        headers=other
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job not found"


def test_delete_job_cancels_pending_notifications(client, db_connection):
    recruiter = recruiter_headers(client)
    job_id = create_test_job(client, recruiter)

    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint"
    )

    try:
        invitation = OutboxEvent(
            event_type="email.send",
            payload=json.dumps({
                "invitation_key": f"job:{job_id}:candidate:123"
            }),
            status="pending"
        )

        reminder = OutboxEvent(
            event_type="email.send",
            payload=json.dumps({
                "email_type": "interview_reminder",
                "job_id": job_id
            }),
            status="pending"
        )

        unrelated = OutboxEvent(
            event_type="email.send",
            payload=json.dumps({
                "invitation_key": "job:99999:candidate:123"
            }),
            status="pending"
        )

        db.add_all([invitation, reminder, unrelated])
        db.commit()

    finally:
        db.close()

    response = client.delete(
        f"/api/v1/jobs/{job_id}",
        headers=recruiter
    )

    assert response.status_code == 200
    assert response.json()["status"] == "deleted"
    assert response.json()["cancelled_pending_notifications"] == 2

    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint"
    )

    try:
        events = db.query(OutboxEvent).filter(
            OutboxEvent.event_type == "email.send"
        ).all()

        cancelled = [
            event for event in events
            if event.status == "cancelled"
        ]

        pending = [
            event for event in events
            if event.status == "pending"
        ]

        assert len(cancelled) == 2
        assert len(pending) == 1
        assert json.loads(pending[0].payload)["invitation_key"].startswith(
            "job:99999:"
        )

    finally:
        db.close()

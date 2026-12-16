from datetime import datetime, timedelta, timezone

from tests.test_jobs_api import register_user, register_recruiter, create_job


def sample_config():
    return {
        "difficulty": "Medium",
        "tone": "Professional",
        "duration": 30,
        "categories": [
            "Technical Knowledge",
            "Problem Solving",
            "Project Understanding",
            "Communication",
            "Confidence"
        ],
        "criteria": [
            {"name": "Technical Knowledge", "weight": 30},
            {"name": "Problem Solving", "weight": 25},
            {"name": "Project Understanding", "weight": 20},
            {"name": "Communication", "weight": 15},
            {"name": "Confidence", "weight": 10}
        ]
    }


def setup_interview(client, recruiter_email, candidate_email):
    recruiter = register_recruiter(client, recruiter_email)
    candidate = register_user(client, candidate_email, "candidate")

    job = create_job(client, recruiter).json()

    config_response = client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )
    assert config_response.status_code == 200

    selection_response = client.post(
        "/api/v1/job-selections",
        headers=candidate,
        json={"job_id": job["id"]}
    )
    assert selection_response.status_code == 201

    return recruiter, candidate, job


def test_schedule_interview_successfully(client):
    recruiter, candidate, job = setup_interview(
        client, "schedule1_recruiter@example.com",
        "schedule1_candidate@example.com"
    )

    scheduled_at = (
        datetime.now(timezone.utc) + timedelta(days=2)
    ).isoformat()

    response = client.post(
        f"/api/v1/interviews/{job['id']}/candidates/"
        f"{candidate and 2}/schedule",
        headers=recruiter,
        json={"scheduled_at": scheduled_at}
    )

    # Retry using the candidate ID obtained from the selection record
    if response.status_code == 404:
        selections = client.get(
            "/api/v1/job-selections",
            headers=candidate
        )
        candidate_id = selections.json()[0]["candidate_id"]

        response = client.post(
            f"/api/v1/interviews/{job['id']}/candidates/"
            f"{candidate_id}/schedule",
            headers=recruiter,
            json={"scheduled_at": scheduled_at}
        )

    assert response.status_code == 200
    assert response.json()["status"] == "interview_scheduled"
    assert response.json()["job_id"] == job["id"]
    assert response.json()["reminder_sent_at"] is None


def test_schedule_interview_requires_job_selection(client):
    recruiter = register_recruiter(
        client, "schedule2_recruiter@example.com"
    )
    candidate = register_user(
        client, "schedule2_candidate@example.com", "candidate"
    )
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )

    candidate_id = client.get(
        "/api/v1/auth/me",
        headers=candidate
    ).json()["id"]

    response = client.post(
        f"/api/v1/interviews/{job['id']}/candidates/"
        f"{candidate_id}/schedule",
        headers=recruiter,
        json={
            "scheduled_at": (
                datetime.now(timezone.utc) + timedelta(days=2)
            ).isoformat()
        }
    )

    assert response.status_code == 400


def test_schedule_interview_rejects_missing_timezone(client):
    recruiter, candidate, job = setup_interview(
        client, "schedule3_recruiter@example.com",
        "schedule3_candidate@example.com"
    )

    candidate_id = client.get(
        "/api/v1/job-selections",
        headers=candidate
    ).json()[0]["candidate_id"]

    response = client.post(
        f"/api/v1/interviews/{job['id']}/candidates/"
        f"{candidate_id}/schedule",
        headers=recruiter,
        json={"scheduled_at": "2027-12-20T10:00:00"}
    )

    assert response.status_code == 422


def test_notify_candidate_interview_link(client):
    recruiter, candidate, job = setup_interview(
        client, "notify1_recruiter@example.com",
        "notify1_candidate@example.com"
    )

    candidate_id = client.get(
        "/api/v1/job-selections",
        headers=candidate
    ).json()[0]["candidate_id"]

    response = client.post(
        f"/api/v1/interviews/{job['id']}/candidates/"
        f"{candidate_id}/notify",
        headers=recruiter
    )

    assert response.status_code == 200
    assert response.json()["status"] == "interview_link_queued"
    assert response.json()["candidate_id"] == candidate_id
    assert response.json()["job_id"] == job["id"]


def test_duplicate_interview_link_notification_rejected(client):
    recruiter, candidate, job = setup_interview(
        client, "notify2_recruiter@example.com",
        "notify2_candidate@example.com"
    )

    candidate_id = client.get(
        "/api/v1/job-selections",
        headers=candidate
    ).json()[0]["candidate_id"]

    url = (
        f"/api/v1/interviews/{job['id']}/candidates/"
        f"{candidate_id}/notify"
    )

    first = client.post(url, headers=recruiter)
    second = client.post(url, headers=recruiter)

    assert first.status_code == 200
    assert second.status_code == 409


def test_generate_livekit_token(client, monkeypatch):
    recruiter, candidate, job = setup_interview(
        client, "token1_recruiter@example.com",
        "token1_candidate@example.com"
    )

    monkeypatch.setenv("LIVEKIT_URL", "ws://localhost:7880")
    monkeypatch.setenv("LIVEKIT_API_KEY", "test_api_key")
    monkeypatch.setenv("LIVEKIT_API_SECRET", "recruitx_test_secret_key_for_testing_2026")

    response = client.post(
        "/api/v1/interviews/token",
        headers=candidate,
        json={
            "room_name": "recruitx-test-room",
            "job_id": job["id"]
        }
    )

    assert response.status_code == 200

    data = response.json()
    assert data["server_url"] == "ws://localhost:7880"
    assert data["room_name"] == "recruitx-test-room"
    assert data["token"]
    assert data["participant_identity"]


def test_generate_token_requires_job_selection(client, monkeypatch):
    recruiter = register_recruiter(
        client, "token2_recruiter@example.com"
    )
    candidate = register_user(
        client, "token2_candidate@example.com", "candidate"
    )
    job = create_job(client, recruiter).json()

    response = client.post(
        "/api/v1/interviews/token",
        headers=candidate,
        json={
            "room_name": "recruitx-test-room",
            "job_id": job["id"]
        }
    )

    assert response.status_code == 403


def test_livekit_token_rejects_missing_configuration(
    client, monkeypatch
):
    recruiter, candidate, job = setup_interview(
        client, "token3_recruiter@example.com",
        "token3_candidate@example.com"
    )

    monkeypatch.delenv("LIVEKIT_URL", raising=False)
    monkeypatch.delenv("LIVEKIT_API_KEY", raising=False)
    monkeypatch.delenv("LIVEKIT_API_SECRET", raising=False)

    response = client.post(
        "/api/v1/interviews/token",
        headers=candidate,
        json={
            "room_name": "recruitx-test-room",
            "job_id": job["id"]
        }
    )

    assert response.status_code == 500
    assert response.json()["detail"] == "LiveKit configuration is missing"


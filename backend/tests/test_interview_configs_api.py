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


def test_create_interview_config(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    response = client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )

    assert response.status_code == 200
    assert response.json()["job_id"] == job["id"]
    assert response.json()["difficulty"] == "Medium"
    assert response.json()["duration"] == 30


def test_get_interview_config(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )

    response = client.get(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter
    )

    assert response.status_code == 200
    assert response.json()["job_id"] == job["id"]


def test_update_existing_interview_config(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )

    updated = sample_config()
    updated["difficulty"] = "Hard"
    updated["tone"] = "Friendly"
    updated["duration"] = 45

    response = client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=updated
    )

    assert response.status_code == 200
    assert response.json()["difficulty"] == "Hard"
    assert response.json()["tone"] == "Friendly"
    assert response.json()["duration"] == 45


def test_reject_invalid_interview_config(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    invalid = sample_config()
    invalid["difficulty"] = "Very Hard"

    response = client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=invalid
    )

    assert response.status_code == 422


def test_reject_interview_config_with_invalid_total_weight(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    invalid = sample_config()
    invalid["criteria"][0]["weight"] = 50

    response = client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=invalid
    )

    assert response.status_code == 422


def test_recruiter_cannot_access_another_recruiters_config(client):
    recruiter_one = register_recruiter(client, "config_owner@example.com")
    recruiter_two = register_recruiter(client, "config_other@example.com")

    job = create_job(client, recruiter_one).json()

    response = client.get(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter_two
    )

    assert response.status_code == 404


def test_get_missing_interview_config(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    response = client.get(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter
    )

    assert response.status_code == 404


def test_candidate_cannot_access_config_without_job_selection(client):
    recruiter = register_recruiter(client)
    candidate = register_user(client, "config_candidate1@example.com", "candidate")
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )

    response = client.get(
        f"/api/v1/interview-configs/candidate/{job['id']}",
        headers=candidate
    )

    assert response.status_code == 403


def test_selected_candidate_can_access_interview_config(client):
    recruiter = register_recruiter(client)
    candidate = register_user(client, "config_candidate2@example.com", "candidate")
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/interview-configs/{job['id']}",
        headers=recruiter,
        json=sample_config()
    )

    selection = client.post(
        "/api/v1/job-selections",
        headers=candidate,
        json={"job_id": job["id"]}
    )
    assert selection.status_code == 201

    response = client.get(
        f"/api/v1/interview-configs/candidate/{job['id']}",
        headers=candidate
    )

    assert response.status_code == 200
    assert response.json()["job_id"] == job["id"]

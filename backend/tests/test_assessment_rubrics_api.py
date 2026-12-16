from tests.test_jobs_api import register_user, register_recruiter, create_job


def sample_rubric():
    return {
        "criteria": [
            {"name": "Technical Knowledge", "weight": 30},
            {"name": "Problem Solving", "weight": 25},
            {"name": "Project Understanding", "weight": 20},
            {"name": "Communication", "weight": 15},
            {"name": "Confidence", "weight": 10}
        ]
    }


def test_save_assessment_rubric(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    response = client.put(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter,
        json=sample_rubric()
    )

    assert response.status_code == 200
    assert response.json()["job_id"] == job["id"]
    assert len(response.json()["criteria"]) == 5
    assert sum(item["weight"] for item in response.json()["criteria"]) == 100


def test_get_assessment_rubric(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter,
        json=sample_rubric()
    )

    response = client.get(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter
    )

    assert response.status_code == 200
    assert response.json()["job_id"] == job["id"]


def test_update_existing_assessment_rubric(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    client.put(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter,
        json=sample_rubric()
    )

    updated = {
        "criteria": [
            {"name": "Technical Knowledge", "weight": 40},
            {"name": "Problem Solving", "weight": 20},
            {"name": "Project Understanding", "weight": 15},
            {"name": "Communication", "weight": 15},
            {"name": "Confidence", "weight": 10}
        ]
    }

    response = client.put(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter,
        json=updated
    )

    assert response.status_code == 200
    assert response.json()["criteria"][0]["weight"] == 40


def test_assessment_rubric_rejects_invalid_total(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    invalid_data = {
        "criteria": [
            {"name": "Technical Knowledge", "weight": 50},
            {"name": "Problem Solving", "weight": 20}
        ]
    }

    response = client.put(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter,
        json=invalid_data
    )

    assert response.status_code == 422


def test_recruiter_cannot_access_another_recruiters_rubric(client):
    recruiter_one = register_recruiter(client, "rubric_owner@example.com")
    recruiter_two = register_recruiter(client, "rubric_other@example.com")

    job = create_job(client, recruiter_one).json()

    response = client.get(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter_two
    )

    assert response.status_code == 404


def test_candidate_cannot_access_assessment_rubric(client):
    recruiter = register_recruiter(client)
    candidate = register_user(client, "rubric_candidate@example.com", "candidate")
    job = create_job(client, recruiter).json()

    response = client.get(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=candidate
    )

    assert response.status_code == 403


def test_get_missing_assessment_rubric(client):
    recruiter = register_recruiter(client)
    job = create_job(client, recruiter).json()

    response = client.get(
        f"/api/v1/assessment-rubrics/{job['id']}",
        headers=recruiter
    )

    assert response.status_code == 404

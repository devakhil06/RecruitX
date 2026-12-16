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


def register_recruiter(client, email="recruiter_jobs@example.com"):
    return register_user(client, email, "recruiter")


def sample_job():
    return {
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


def create_job(client, headers):
    return client.post(
        "/api/v1/jobs",
        headers=headers,
        json=sample_job()
    )


def test_create_job_success(client):
    headers = register_recruiter(client)

    response = create_job(client, headers)

    assert response.status_code == 201
    assert response.json()["title"] == "Python Backend Developer"
    assert response.json()["company_name"] == "RecruitX Technologies"
    assert response.json()["required_skills"] == [
        "Python", "FastAPI", "PostgreSQL"
    ]
    assert response.json()["recruiter_id"]


def test_get_recruiter_jobs(client):
    headers = register_recruiter(client)

    create_job(client, headers)
    create_job(client, headers)

    response = client.get(
        "/api/v1/jobs",
        headers=headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_recruiter_only_sees_own_jobs(client):
    recruiter_one = register_recruiter(
        client,
        "recruiter_one@example.com"
    )
    recruiter_two = register_recruiter(
        client,
        "recruiter_two@example.com"
    )

    create_job(client, recruiter_one)
    create_job(client, recruiter_two)

    response = client.get(
        "/api/v1/jobs",
        headers=recruiter_one
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_single_job(client):
    headers = register_recruiter(client)

    created = create_job(client, headers)
    job_id = created.json()["id"]

    response = client.get(
        f"/api/v1/jobs/{job_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == job_id
    assert response.json()["title"] == "Python Backend Developer"


def test_update_job(client):
    headers = register_recruiter(client)

    created = create_job(client, headers)
    job_id = created.json()["id"]

    updated_data = sample_job()
    updated_data["title"] = "Senior Python Developer"
    updated_data["difficulty"] = "Hard"

    response = client.put(
        f"/api/v1/jobs/{job_id}",
        headers=headers,
        json=updated_data
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Senior Python Developer"
    assert response.json()["difficulty"] == "Hard"


def test_delete_job(client):
    headers = register_recruiter(client)

    created = create_job(client, headers)
    job_id = created.json()["id"]

    response = client.delete(
        f"/api/v1/jobs/{job_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "deleted"
    assert response.json()["job_id"] == job_id

    missing = client.get(
        f"/api/v1/jobs/{job_id}",
        headers=headers
    )

    assert missing.status_code == 404


def test_recruiter_cannot_access_another_recruiters_job(client):
    recruiter_one = register_recruiter(
        client,
        "owner_recruiter@example.com"
    )
    recruiter_two = register_recruiter(
        client,
        "other_recruiter@example.com"
    )

    created = create_job(client, recruiter_one)
    job_id = created.json()["id"]

    response = client.get(
        f"/api/v1/jobs/{job_id}",
        headers=recruiter_two
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job not found"


def test_candidate_cannot_create_job(client):
    headers = register_user(
        client,
        "candidate_jobs@example.com",
        "candidate"
    )

    response = create_job(client, headers)

    assert response.status_code == 403


def test_compile_ai_config(client):
    headers = register_recruiter(client)

    created = create_job(client, headers)
    job_id = created.json()["id"]

    response = client.post(
        f"/api/v1/jobs/{job_id}/compile-ai-config",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "compiled"
    assert data["job_id"] == job_id
    assert data["description_used"] is True

    interview = data["interview_configuration"]

    assert interview["difficulty"] == "Medium"
    assert interview["tone"] == "Professional"
    assert interview["duration"] == 45
    assert len(interview["criteria"]) == 5
    assert sum(item["weight"] for item in interview["criteria"]) == 100

    rubric = data["assessment_rubric"]["criteria"]

    assert len(rubric) == 5
    assert sum(item["weight"] for item in rubric) == 100


def test_compile_config_for_missing_job(client):
    headers = register_recruiter(client)

    response = client.post(
        "/api/v1/jobs/999999/compile-ai-config",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job not found"

from tests.test_jobs_api import register_user, register_recruiter, create_job


def test_candidate_selects_job_successfully(client):
    recruiter = register_recruiter(client)
    candidate = register_user(client, "select1@example.com", "candidate")

    job = create_job(client, recruiter).json()

    response = client.post(
        "/api/v1/job-selections",
        headers=candidate,
        json={"job_id": job["id"]}
    )

    assert response.status_code == 201
    assert response.json()["job_id"] == job["id"]
    assert response.json()["selection_status"] == "selected"


def test_candidate_cannot_select_missing_job(client):
    candidate = register_user(client, "select2@example.com", "candidate")

    response = client.post(
        "/api/v1/job-selections",
        headers=candidate,
        json={"job_id": 999999}
    )

    assert response.status_code == 404


def test_candidate_cannot_select_same_job_twice(client):
    recruiter = register_recruiter(client)
    candidate = register_user(client, "select3@example.com", "candidate")
    job = create_job(client, recruiter).json()

    client.post(
        "/api/v1/job-selections",
        headers=candidate,
        json={"job_id": job["id"]}
    )

    response = client.post(
        "/api/v1/job-selections",
        headers=candidate,
        json={"job_id": job["id"]}
    )

    assert response.status_code == 409


def test_candidate_sees_only_own_selected_jobs(client):
    recruiter = register_recruiter(client)
    candidate_one = register_user(client, "select4@example.com", "candidate")
    candidate_two = register_user(client, "select5@example.com", "candidate")

    job_one = create_job(client, recruiter).json()
    job_two = create_job(client, recruiter).json()

    client.post(
        "/api/v1/job-selections",
        headers=candidate_one,
        json={"job_id": job_one["id"]}
    )

    client.post(
        "/api/v1/job-selections",
        headers=candidate_two,
        json={"job_id": job_two["id"]}
    )

    response = client.get(
        "/api/v1/job-selections",
        headers=candidate_one
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["job_id"] == job_one["id"]


def test_recruiter_cannot_select_job(client):
    recruiter = register_recruiter(client)

    response = client.post(
        "/api/v1/job-selections",
        headers=recruiter,
        json={"job_id": 1}
    )

    assert response.status_code == 403

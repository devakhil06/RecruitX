from datetime import datetime, timezone, timedelta

from sqlalchemy.orm import Session

from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.job import Job


def register_user(client, email, role):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": f"Test {role.title()}",
            "email": email,
            "password": "TestPassword123!",
            "role": role,
        },
    )
    assert response.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": "TestPassword123!",
        },
    )
    assert login.status_code == 200

    return {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }


def create_candidate(client, email="matching_candidate@example.com"):
    return register_user(client, email, "candidate")


def create_recruiter(client, email="matching_recruiter@example.com"):
    return register_user(client, email, "recruiter")


def create_resume_profile(
    client,
    headers,
    db_connection,
    email="matching_candidate@example.com",
    processing_status="completed",
):
    profile_response = client.get(
        "/api/v1/auth/me",
        headers=headers,
    )
    assert profile_response.status_code == 200

    user_id = profile_response.json()["id"]

    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint",
    )

    try:
        resume = Resume(
            user_id=user_id,
            original_filename="test_resume.pdf",
            stored_filename=f"{email.replace('@', '_')}.pdf",
            file_path="test_resume.pdf",
            content_type="application/pdf",
            uploaded_at=datetime.now(timezone.utc),
        )

        db.add(resume)
        db.flush()

        profile = ResumeProfile(
            resume_id=resume.id,
            skills=[
                {"name": "Python", "confirmed": True},
                {"name": "FastAPI", "confirmed": True},
            ],
            projects=[],
            experience=[],
            processing_status=processing_status,
        )

        db.add(profile)
        db.commit()

        return resume.id

    finally:
        db.close()


def create_job_record(
    client,
    headers,
    title="Python Backend Developer",
    required_skills=None,
):
    response = client.post(
        "/api/v1/jobs",
        headers=headers,
        json={
            "title": title,
            "company_name": "RecruitX Technologies",
            "description": "Develop backend applications and REST APIs.",
            "required_skills": required_skills or [
                "Python",
                "FastAPI",
                "PostgreSQL",
            ],
            "experience_required": "0-1 Years",
            "qualification": "B.Tech",
            "assessment_type": "AI Interview",
            "difficulty": "Medium",
            "duration": "45 minutes",
        },
    )

    assert response.status_code == 201
    return response.json()


def test_recommendations_require_candidate_role(client):
    recruiter = create_recruiter(client)

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=recruiter,
    )

    assert response.status_code == 403


def test_recommendations_require_authentication(client):
    response = client.get(
        "/api/v1/job-matching/recommendations"
    )

    assert response.status_code == 401


def test_recommendations_return_404_without_resume(client):
    candidate = create_candidate(client)

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=candidate,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == (
        "Please upload a resume before viewing job recommendations"
    )


def test_recommendations_return_409_when_resume_pending(
    client,
    db_connection,
):
    candidate = create_candidate(client)

    create_resume_profile(
        client,
        candidate,
        db_connection,
        processing_status="pending",
    )

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=candidate,
    )

    assert response.status_code == 409
    assert response.json()["detail"] == (
        "Resume processing is not completed yet"
    )


def test_recommendations_return_empty_list_when_no_jobs_exist(
    client,
    db_connection,
):
    candidate = create_candidate(client)

    resume_id = create_resume_profile(
        client,
        candidate,
        db_connection,
    )

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=candidate,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["resume_id"] == resume_id
    assert data["processing_status"] == "completed"
    assert data["total_jobs"] == 0
    assert data["recommendations"] == []


def test_recommendations_return_matching_jobs(
    client,
    db_connection,
):
    candidate = create_candidate(client)
    recruiter = create_recruiter(client)

    resume_id = create_resume_profile(
        client,
        candidate,
        db_connection,
    )

    create_job_record(
        client,
        recruiter,
        required_skills=["Python", "FastAPI"],
    )

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=candidate,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["resume_id"] == resume_id
    assert data["total_jobs"] == 1

    recommendation = data["recommendations"][0]

    assert recommendation["title"] == "Python Backend Developer"
    assert recommendation["required_skills"] == ["Python", "FastAPI"]
    assert recommendation["matched_skills"] == ["Python", "FastAPI"]
    assert recommendation["missing_skills"] == []
    assert recommendation["recommendation_status"] == (
        "Requires recruiter review"
    )



def test_recommendations_are_ordered_newest_first(
    client,
    db_connection,
):
    candidate = create_candidate(client)
    recruiter = create_recruiter(client)

    create_resume_profile(
        client,
        candidate,
        db_connection,
    )

    older_job = create_job_record(
        client,
        recruiter,
        title="Older Job",
    )

    # Explicitly make the first job older.
    # PostgreSQL now() can return the same timestamp
    # for multiple inserts inside one transaction.
    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint",
    )

    try:
        db.query(Job).filter(
            Job.id == older_job["id"]
        ).update(
            {
                Job.created_at: (
                    datetime.now(timezone.utc) - timedelta(days=1)
                )
            },
            synchronize_session=False,
        )
        db.commit()
    finally:
        db.close()

    create_job_record(
        client,
        recruiter,
        title="Newer Job",
    )

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=candidate,
    )
    assert response.status_code == 200
    titles = [
        item["title"]
        for item in response.json()["recommendations"]
    ]
    assert titles == ["Newer Job", "Older Job"]



def test_candidate_only_receives_recommendations_for_own_resume(
    client,
    db_connection,
):
    candidate_one = create_candidate(
        client,
        "candidate_one_matching@example.com",
    )

    candidate_two = create_candidate(
        client,
        "candidate_two_matching@example.com",
    )

    recruiter = create_recruiter(client)

    resume_one_id = create_resume_profile(
        client,
        candidate_one,
        db_connection,
        "candidate_one_matching@example.com",
    )

    create_resume_profile(
        client,
        candidate_two,
        db_connection,
        "candidate_two_matching@example.com",
    )

    create_job_record(client, recruiter)

    response = client.get(
        "/api/v1/job-matching/recommendations",
        headers=candidate_one,
    )

    assert response.status_code == 200
    assert response.json()["resume_id"] == resume_one_id

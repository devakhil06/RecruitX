from sqlalchemy.orm import Session

from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile


def create_candidate_with_profile(client, db_connection, status="completed"):
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Profile Test Candidate",
            "email": "profile_test@example.com",
            "password": "TestPassword123!",
            "role": "candidate"
        }
    )
    assert registration.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "profile_test@example.com",
            "password": "TestPassword123!"
        }
    )
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    user_id = login.json()["user"]["id"]

    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint"
    )

    try:
        resume = Resume(
            user_id=user_id,
            original_filename="profile_test.pdf",
            stored_filename="profile_test.pdf",
            file_path="test_profile_resume.pdf",
            content_type="application/pdf"
        )

        db.add(resume)
        db.flush()

        profile = ResumeProfile(
            resume_id=resume.id,
            processing_status=status,
            skills=[
                {
                    "name": "Python",
                    "evidence": "Developed Python applications",
                    "confirmed": False
                }
            ],
            education=[
                {
                    "degree": "B.Tech",
                    "field": "Computer Science"
                }
            ],
            education_confirmed=False,
            experience=[],
            projects=[],
            evidence_snippets=[]
        )

        db.add(profile)
        db.commit()

    finally:
        db.close()

    return headers


def test_update_candidate_skills(client, db_connection):
    headers = create_candidate_with_profile(client, db_connection)

    response = client.put(
        "/api/v1/resumes/my-profile/skills",
        headers=headers,
        json={
            "skills": [
                {
                    "name": "Python",
                    "evidence": "Built backend applications",
                    "confirmed": True
                },
                {
                    "name": "FastAPI",
                    "evidence": "Created REST APIs",
                    "confirmed": True
                }
            ]
        }
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Skills updated successfully"
    assert len(response.json()["skills"]) == 2
    assert response.json()["skills"][0]["confirmed"] is True


def test_update_candidate_projects(client, db_connection):
    headers = create_candidate_with_profile(client, db_connection)

    response = client.put(
        "/api/v1/resumes/my-profile/projects",
        headers=headers,
        json={
            "projects": [
                {
                    "title": "RecruitX",
                    "description": "AI-driven recruitment automation platform",
                    "technologies": ["Python", "FastAPI", "React"],
                    "confirmed": True
                }
            ]
        }
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Projects updated successfully"
    assert response.json()["projects"][0]["title"] == "RecruitX"
    assert response.json()["projects"][0]["confirmed"] is True


def test_update_education_confirmation(client, db_connection):
    headers = create_candidate_with_profile(client, db_connection)

    response = client.put(
        "/api/v1/resumes/my-profile/education-confirmation",
        headers=headers,
        json={"confirmed": True}
    )

    assert response.status_code == 200
    assert response.json()["message"] == (
        "Education confirmation updated successfully"
    )
    assert response.json()["education_confirmed"] is True


def test_skill_update_rejected_when_processing_pending(client, db_connection):
    headers = create_candidate_with_profile(
        client,
        db_connection,
        status="pending"
    )

    response = client.put(
        "/api/v1/resumes/my-profile/skills",
        headers=headers,
        json={
            "skills": [
                {
                    "name": "Python",
                    "evidence": "Test evidence",
                    "confirmed": True
                }
            ]
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Resume processing is not completed"
    )


def test_project_update_rejected_when_processing_pending(client, db_connection):
    headers = create_candidate_with_profile(
        client,
        db_connection,
        status="pending"
    )

    response = client.put(
        "/api/v1/resumes/my-profile/projects",
        headers=headers,
        json={"projects": []}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Resume processing is not completed"
    )


def test_education_confirmation_rejected_when_processing_pending(
    client,
    db_connection
):
    headers = create_candidate_with_profile(
        client,
        db_connection,
        status="pending"
    )

    response = client.put(
        "/api/v1/resumes/my-profile/education-confirmation",
        headers=headers,
        json={"confirmed": True}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Resume processing is not completed"
    )


def test_skill_update_returns_404_without_resume_profile(client):
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "No Resume Candidate",
            "email": "no_resume_profile@example.com",
            "password": "TestPassword123!",
            "role": "candidate"
        }
    )
    assert registration.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "no_resume_profile@example.com",
            "password": "TestPassword123!"
        }
    )

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    response = client.put(
        "/api/v1/resumes/my-profile/skills",
        headers=headers,
        json={"skills": []}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "No resume profile found"

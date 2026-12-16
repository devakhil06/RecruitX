import json

import pytest
from sqlalchemy.orm import Session

from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.outbox_event import OutboxEvent
from app.routers.resumes import UPLOAD_DIR


def register_candidate(client, role="candidate"):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Resume Test User",
            "email": "resume_test@example.com",
            "password": "TestPassword123!",
            "role": role
        }
    )
    assert response.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "resume_test@example.com",
            "password": "TestPassword123!"
        }
    )
    assert login.status_code == 200

    return {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }


@pytest.fixture(autouse=True)
def cleanup_uploaded_files():
    existing_files = set(UPLOAD_DIR.iterdir())

    yield

    for file_path in set(UPLOAD_DIR.iterdir()) - existing_files:
        if file_path.is_file():
            file_path.unlink()


def test_upload_valid_pdf_creates_all_records(client, db_connection):
    headers = register_candidate(client)

    pdf_content = b"%PDF-1.4\nRecruitX resume integration test"

    response = client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "candidate_resume.pdf",
                pdf_content,
                "application/pdf"
            )
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["message"] == "Resume uploaded successfully"
    assert data["processing_status"] == "pending"
    assert data["outbox_event_created"] is True
    assert data["resume"]["filename"] == "candidate_resume.pdf"

    resume_id = data["resume"]["id"]

    db = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint"
    )

    try:
        resume = db.query(Resume).filter(
            Resume.id == resume_id
        ).first()

        assert resume is not None
        assert resume.content_type == "application/pdf"
        assert resume.file_path

        profile = db.query(ResumeProfile).filter(
            ResumeProfile.resume_id == resume_id
        ).first()

        assert profile is not None
        assert profile.processing_status == "pending"

        event = db.query(OutboxEvent).filter(
            OutboxEvent.event_type == "resume.uploaded"
        ).first()

        assert event is not None
        assert event.status == "pending"
        assert json.loads(event.payload)["resume_id"] == resume_id

    finally:
        db.close()


def test_get_my_resume_after_upload(client):
    headers = register_candidate(client)

    client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "candidate.pdf",
                b"%PDF-1.4\nResume test",
                "application/pdf"
            )
        }
    )

    response = client.get(
        "/api/v1/resumes/my-resume",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["filename"] == "candidate.pdf"
    assert response.json()["content_type"] == "application/pdf"


def test_get_my_profile_after_upload(client):
    headers = register_candidate(client)

    client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "candidate.pdf",
                b"%PDF-1.4\nResume test",
                "application/pdf"
            )
        }
    )

    response = client.get(
        "/api/v1/resumes/my-profile",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["processing_status"] == "pending"
    assert response.json()["skills"] == []
    assert response.json()["projects"] == []


def test_download_my_resume(client):
    headers = register_candidate(client)

    pdf_content = b"%PDF-1.4\nDownload integration test"

    client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "download_test.pdf",
                pdf_content,
                "application/pdf"
            )
        }
    )

    response = client.get(
        "/api/v1/resumes/download",
        headers=headers
    )

    assert response.status_code == 200
    assert response.content == pdf_content
    assert response.headers["content-type"] == "application/pdf"


def test_upload_rejects_non_pdf_extension(client):
    headers = register_candidate(client)

    response = client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "resume.txt",
                b"Some resume text",
                "text/plain"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Only PDF files are allowed"


def test_upload_rejects_empty_file(client):
    headers = register_candidate(client)

    response = client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "empty.pdf",
                b"",
                "application/pdf"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty"


def test_upload_rejects_invalid_pdf_signature(client):
    headers = register_candidate(client)

    response = client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "invalid.pdf",
                b"This is not a PDF",
                "application/pdf"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid PDF file"


def test_upload_rejects_file_over_5mb(client):
    headers = register_candidate(client)

    oversized_content = b"%PDF-1.4\n" + (
        b"A" * (5 * 1024 * 1024)
    )

    response = client.post(
        "/api/v1/resumes/upload",
        headers=headers,
        files={
            "file": (
                "oversized.pdf",
                oversized_content,
                "application/pdf"
            )
        }
    )

    assert response.status_code == 413
    assert response.json()["detail"] == "File size must not exceed 5 MB"


def test_resume_endpoints_require_candidate_role(client):
    headers = register_candidate(client, role="recruiter")

    response = client.get(
        "/api/v1/resumes/my-resume",
        headers=headers
    )

    assert response.status_code == 403


def test_my_resume_returns_404_when_none_uploaded(client):
    headers = register_candidate(client)

    response = client.get(
        "/api/v1/resumes/my-resume",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "No resume uploaded yet"


def test_my_profile_returns_404_when_none_uploaded(client):
    headers = register_candidate(client)

    response = client.get(
        "/api/v1/resumes/my-profile",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "No resume profile found"

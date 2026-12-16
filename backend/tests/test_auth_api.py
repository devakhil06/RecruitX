def register_candidate(client, email="candidate_test@example.com"):
    return client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test Candidate",
            "email": email,
            "password": "TestPassword123!",
            "role": "candidate"
        }
    )


def login_user(client, email="candidate_test@example.com"):
    return client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": "TestPassword123!"
        }
    )


def test_register_candidate_success(client):
    response = register_candidate(client)

    assert response.status_code == 201
    assert response.json()["email"] == "candidate_test@example.com"
    assert response.json()["role"] == "candidate"
    assert response.json()["is_active"] is True


def test_register_duplicate_email(client):
    register_candidate(client)

    response = register_candidate(client)

    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"


def test_register_invalid_role(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Invalid Role User",
            "email": "invalid_role@example.com",
            "password": "TestPassword123!",
            "role": "admin"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Role must be candidate or recruiter"


def test_login_success(client):
    register_candidate(client)

    response = login_user(client)

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]
    assert response.json()["user"]["role"] == "candidate"


def test_login_invalid_password(client):
    register_candidate(client)

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "candidate_test@example.com",
            "password": "WrongPassword123!"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_candidate_access_permissions(client):
    register_candidate(client)

    login_response = login_user(client)
    token = login_response.json()["access_token"]

    response = client.get(
        "/api/v1/auth/candidate-only",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Candidate access granted"


def test_candidate_cannot_access_recruiter_endpoint(client):
    register_candidate(client)

    login_response = login_user(client)
    token = login_response.json()["access_token"]

    response = client.get(
        "/api/v1/auth/recruiter-only",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403


def test_authenticated_user_profile(client):
    register_candidate(client)

    login_response = login_user(client)
    token = login_response.json()["access_token"]

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["email"] == "candidate_test@example.com"

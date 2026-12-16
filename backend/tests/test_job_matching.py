import pytest

from app.services.job_matching import (
    CLAIM_WEIGHT,
    CONTEXT_WEIGHT,
    calculate_cosine_scores,
    calculate_job_match,
    clean_text,
)


def test_matching_weights_are_valid():
    assert CLAIM_WEIGHT == 0.35
    assert CONTEXT_WEIGHT == 0.65
    assert CLAIM_WEIGHT + CONTEXT_WEIGHT == 1.0
    assert CONTEXT_WEIGHT > CLAIM_WEIGHT


def test_clean_text_handles_invalid_values():
    assert clean_text("  Python  ") == "Python"
    assert clean_text("") == ""
    assert clean_text(None) == ""
    assert clean_text(123) == ""


def test_confirmed_and_missing_skills():
    profile = {
        "skills": [
            {"name": "Python", "confirmed": True},
            {"name": "FastAPI", "confirmed": True},
            {"name": "Docker", "confirmed": False},
        ],
        "projects": [],
        "experience": [],
    }

    job = {
        "required_skills": [
            "Python",
            "FastAPI",
            "PostgreSQL",
        ]
    }

    result = calculate_job_match(profile, job)

    assert result["matched_skills"] == ["Python", "FastAPI"]
    assert result["missing_skills"] == ["PostgreSQL"]
    assert result["confirmed_candidate_skills"] == ["Python", "FastAPI"]


def test_skill_matching_is_case_insensitive():
    profile = {
        "skills": [
            {"name": "python", "confirmed": True},
        ],
        "projects": [],
        "experience": [],
    }

    job = {"required_skills": ["Python"]}

    result = calculate_job_match(profile, job)

    assert result["matched_skills"] == ["Python"]
    assert result["missing_skills"] == []


def test_unconfirmed_skills_are_excluded():
    profile = {
        "skills": [
            {"name": "Python", "confirmed": False},
        ],
        "projects": [],
        "experience": [],
    }

    job = {"required_skills": ["Python"]}

    result = calculate_job_match(profile, job)

    assert result["confirmed_candidate_skills"] == []
    assert result["matched_skills"] == []
    assert result["missing_skills"] == ["Python"]


def test_confirmed_project_context_is_used():
    profile = {
        "skills": [],
        "projects": [
            {
                "title": "Backend Development Platform",
                "technologies": ["Python", "FastAPI"],
                "description": "Developed REST API services",
                "confirmed": True,
            }
        ],
        "experience": [],
    }

    job = {
        "required_skills": ["Python", "FastAPI", "REST API"]
    }

    result = calculate_job_match(profile, job)

    assert result["project_context_used"] is True
    assert result["context_similarity"] > 0
    assert result["match_percentage"] > 0


def test_unconfirmed_projects_are_excluded():
    profile = {
        "skills": [],
        "projects": [
            {
                "title": "Python Backend Platform",
                "technologies": ["Python", "FastAPI"],
                "description": "Developed REST API services",
                "confirmed": False,
            }
        ],
        "experience": [],
    }

    job = {
        "required_skills": ["Python", "FastAPI"]
    }

    result = calculate_job_match(profile, job)

    assert result["project_context_used"] is False
    assert result["context_similarity"] == 0


def test_experience_evidence_contributes_to_context():
    profile = {
        "skills": [],
        "projects": [],
        "experience": [
            "Developed Python backend services using FastAPI"
        ],
    }

    job = {
        "required_skills": ["Python", "FastAPI"]
    }

    result = calculate_job_match(profile, job)

    assert result["project_context_used"] is True
    assert result["context_similarity"] > 0


def test_empty_job_requirements_return_zero_scores():
    profile = {
        "skills": [{"name": "Python", "confirmed": True}],
        "projects": [],
        "experience": [],
    }

    job = {"required_skills": []}

    result = calculate_job_match(profile, job)

    assert result["match_percentage"] == 0
    assert result["claim_similarity"] == 0
    assert result["context_similarity"] == 0


def test_empty_candidate_profile_returns_zero_scores():
    profile = {
        "skills": [],
        "projects": [],
        "experience": [],
    }

    job = {"required_skills": ["Python", "FastAPI"]}

    result = calculate_job_match(profile, job)

    assert result["match_percentage"] == 0
    assert result["claim_similarity"] == 0
    assert result["context_similarity"] == 0


def test_match_percentage_uses_documented_formula():
    profile = {
        "skills": [
            {"name": "Python", "confirmed": True},
        ],
        "projects": [
            {
                "title": "Python Backend Project",
                "technologies": ["Python"],
                "description": "Python backend development",
                "confirmed": True,
            }
        ],
        "experience": [],
    }

    job = {"required_skills": ["Python", "Backend"]}

    result = calculate_job_match(profile, job)

    expected = round(
        (
            CLAIM_WEIGHT * result["claim_similarity"]
            + CONTEXT_WEIGHT * result["context_similarity"]
        ) * 100,
        2,
    )

    assert result["match_percentage"] == expected


def test_recommendation_requires_recruiter_review():
    profile = {
        "skills": [{"name": "Python", "confirmed": True}],
        "projects": [],
        "experience": [],
    }

    job = {"required_skills": ["Python"]}

    result = calculate_job_match(profile, job)

    assert result["recommendation_status"] == "Requires recruiter review"


def test_cosine_scores_handle_empty_documents():
    claim_score, context_score = calculate_cosine_scores(
        "",
        "",
        "Python FastAPI",
    )

    assert claim_score == 0
    assert context_score == 0


def test_cosine_scores_handle_empty_job_text():
    claim_score, context_score = calculate_cosine_scores(
        "Python",
        "Backend development",
        "",
    )

    assert claim_score == 0
    assert context_score == 0

import pytest

import app.services.resume_nlp as resume_nlp


def test_extracts_technical_skills():
    text = "I developed applications using Python, FastAPI, and PostgreSQL."

    result = resume_nlp.extract_candidate_information(text)

    skill_names = [item["name"].lower() for item in result["skills"]]

    assert "python" in skill_names
    assert "fastapi" in skill_names
    assert "postgresql" in skill_names


def test_skill_matching_is_case_insensitive():
    text = "Experience with PYTHON and python development."

    result = resume_nlp.extract_candidate_information(text)

    skill_names = [item["name"].lower() for item in result["skills"]]

    assert skill_names.count("python") == 1


def test_skill_evidence_is_preserved():
    text = "Developed backend services using Python and FastAPI."

    result = resume_nlp.extract_candidate_information(text)

    python_skill = next(
        item for item in result["skills"]
        if item["name"].lower() == "python"
    )

    assert python_skill["evidence"]
    assert "Python" in python_skill["evidence"]


def test_extracts_education_evidence():
    text = """
    Education
    Bachelor of Technology in Computer Science from CVR College.
    """

    result = resume_nlp.extract_candidate_information(text)

    assert any("Bachelor" in item for item in result["education"])


def test_extracts_experience_only_from_experience_section():
    text = """
    Summary
    Worked with Python and FastAPI.

    Work Experience
    Python Developer at ABC Technologies.
    Developed REST API services.

    Projects
    Built a personal portfolio using React.
    """

    result = resume_nlp.extract_candidate_information(text)

    assert "Python Developer at ABC Technologies." in result["experience"]
    assert "Developed REST API services." in result["experience"]
    assert not any("personal portfolio" in item for item in result["experience"])
    assert not any("Summary" in item for item in result["experience"])


def test_extracts_project_details_and_ignores_links():
    text = """
    Projects
    RecruitX Recruitment Platform
    GitHub | Live Demo
    Technologies: Python, FastAPI, PostgreSQL
    - Developed resume parsing and candidate matching.
    - Implemented recruiter workflows.

    Education
    Bachelor of Technology
    """

    result = resume_nlp.extract_candidate_information(text)

    assert len(result["projects"]) == 1

    project = result["projects"][0]

    assert project["title"] == "RecruitX Recruitment Platform"
    assert project["technologies"] == [
        "Python",
        "FastAPI",
        "PostgreSQL",
    ]
    assert "resume parsing" in project["description"]
    assert "recruiter workflows" in project["description"]
    assert "GitHub" not in project["title"]
    assert "Live Demo" not in project["title"]


def test_empty_resume_text_raises_error():
    with pytest.raises(ValueError, match="Resume text is empty"):
        resume_nlp.extract_candidate_information("   ")


def test_oversized_resume_text_raises_error(monkeypatch):
    monkeypatch.setattr(resume_nlp.nlp, "max_length", 10)

    with pytest.raises(
        ValueError,
        match="Resume text exceeds the supported NLP processing length",
    ):
        resume_nlp.extract_candidate_information("This text is longer than ten characters.")

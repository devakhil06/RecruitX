
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def calculate_job_match(
    candidate_profile: dict,
    job: dict,
) -> dict:
    """
    Calculate an initial job match using TF-IDF and cosine similarity.

    Only candidate-confirmed skills are treated as verified skills.
    Project technologies and descriptions provide additional context.
    """

    # 1. Get candidate-confirmed skills.
    candidate_skills = [
        skill["name"].strip()
        for skill in candidate_profile.get("skills", [])
        if skill.get("confirmed") is True
        and skill.get("name", "").strip()
    ]

    # 2. Get job-required skills.
    required_skills = [
        skill.strip()
        for skill in job.get("required_skills", [])
        if isinstance(skill, str) and skill.strip()
    ]

    # 3. Get candidate project context.
    project_context = []

    for project in candidate_profile.get("projects", []):
        if not isinstance(project, dict):
            continue

        project_context.extend(
            technology
            for technology in project.get("technologies", [])
            if isinstance(technology, str)
        )

        description = project.get("description", "")

        if isinstance(description, str):
            project_context.append(description)

    # 4. Identify directly matching skills.
    confirmed_skill_lookup = {
        skill.casefold(): skill
        for skill in candidate_skills
    }

    matched_skills = [
        skill
        for skill in required_skills
        if skill.casefold() in confirmed_skill_lookup
    ]

    missing_skills = [
        skill
        for skill in required_skills
        if skill.casefold() not in confirmed_skill_lookup
    ]

    # 5. Build separate text documents for TF-IDF comparison.
    candidate_text = " ".join(
        candidate_skills + project_context
    )

    job_text = " ".join(
        required_skills
    )

    # 6. Calculate cosine similarity.
    if not candidate_text.strip() or not job_text.strip():
        similarity_score = 0.0
    else:
        vectorizer = TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2)
        )

        vectors = vectorizer.fit_transform([
            candidate_text,
            job_text
        ])

        similarity_score = float(
            cosine_similarity(
                vectors[0:1],
                vectors[1:2]
            )[0][0]
        )

    match_percentage = round(
        similarity_score * 100,
        2
    )

    # 7. Return an initial, evidence-based matching result.
    return {
        "match_percentage": match_percentage,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "confirmed_candidate_skills": candidate_skills,
        "project_context_used": bool(project_context),
        "recommendation_status": "Requires recruiter review"
    }

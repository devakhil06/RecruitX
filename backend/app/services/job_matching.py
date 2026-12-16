
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# Initial design weights.
# The research paper requires context weight > claim weight
# and both weights must add up to 1.
CLAIM_WEIGHT = 0.35
CONTEXT_WEIGHT = 0.65


def clean_text(value) -> str:
    """Convert valid text into a clean string."""

    if not isinstance(value, str):
        return ""

    return value.strip()


def calculate_cosine_scores(
    claim_text: str,
    context_text: str,
    job_text: str,
) -> tuple[float, float]:
    """
    Calculate separate TF-IDF cosine similarities.

    All three documents use the same fitted vocabulary and IDF values.
    """

    if not job_text.strip():
        return 0.0, 0.0

    if not claim_text.strip() and not context_text.strip():
        return 0.0, 0.0

    try:
        vectorizer = TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            token_pattern=r"(?u)\b\w+\b"
        )

        vectors = vectorizer.fit_transform([
            claim_text,
            context_text,
            job_text
        ])

        claim_score = float(
            cosine_similarity(
                vectors[0:1],
                vectors[2:3]
            )[0][0]
        )

        context_score = float(
            cosine_similarity(
                vectors[1:2],
                vectors[2:3]
            )[0][0]
        )

        return claim_score, context_score

    except ValueError:
        # Handles documents with no usable vocabulary.
        return 0.0, 0.0


def calculate_job_match(
    candidate_profile: dict,
    job: dict,
) -> dict:
    """
    Calculate an initial context-weighted TF-IDF job match.

    Only candidate-confirmed skills and projects are included.
    Extracted work-experience evidence is included as context.

    This score supports recruiter review and is not a hiring decision.
    """

    # 1. Collect candidate-confirmed skills.
    candidate_skills = []

    for skill in candidate_profile.get("skills", []):
        if not isinstance(skill, dict):
            continue

        name = clean_text(skill.get("name"))

        if skill.get("confirmed") is True and name:
            candidate_skills.append(name)

    # 2. Collect valid job requirements.
    required_skills = [
        clean_text(skill)
        for skill in job.get("required_skills", [])
        if clean_text(skill)
    ]

    # 3. Collect confirmed project context.
    project_context = []

    for project in candidate_profile.get("projects", []):
        if not isinstance(project, dict):
            continue

        if project.get("confirmed") is not True:
            continue

        title = clean_text(project.get("title"))

        if title:
            project_context.append(title)

        technologies = project.get("technologies", [])

        if isinstance(technologies, list):
            project_context.extend(
                clean_text(technology)
                for technology in technologies
                if clean_text(technology)
            )

        description = clean_text(project.get("description"))

        if description:
            project_context.append(description)

    # 4. Include extracted work-experience evidence.
    # The current profile schema does not have an experience
    # confirmation field, so this remains extracted evidence.
    experience_context = [
        clean_text(item)
        for item in candidate_profile.get("experience", [])
        if clean_text(item)
    ]

    project_context.extend(experience_context)

    # 5. Identify directly confirmed skill matches and gaps.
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

    # 6. Build separate TF-IDF documents.
    claim_text = " ".join(candidate_skills)
    context_text = " ".join(project_context)
    job_text = " ".join(required_skills)

    # 7. Calculate the two independent cosine similarities.
    claim_score, context_score = calculate_cosine_scores(
        claim_text,
        context_text,
        job_text
    )

    # 8. Apply the documented context-weighted formula.
    similarity_score = (
        CLAIM_WEIGHT * claim_score
        + CONTEXT_WEIGHT * context_score
    )

    match_percentage = round(
        similarity_score * 100,
        2
    )

    # 9. Return the recommendation and its separate evidence scores.
    return {
        "match_percentage": match_percentage,
        "claim_similarity": round(claim_score, 4),
        "context_similarity": round(context_score, 4),
        "claim_weight": CLAIM_WEIGHT,
        "context_weight": CONTEXT_WEIGHT,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "confirmed_candidate_skills": candidate_skills,
        "project_context_used": bool(project_context),
        "recommendation_status": "Requires recruiter review"
    }

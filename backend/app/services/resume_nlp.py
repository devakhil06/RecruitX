
import re

import spacy
from spacy.matcher import PhraseMatcher


# Load the English NLP model once when the service starts.
nlp = spacy.load("en_core_web_sm")


# Initial technical skill vocabulary.
SKILL_TERMS = [
    "Python",
    "Java",
    "JavaScript",
    "TypeScript",
    "C",
    "C++",
    "C#",
    "React",
    "Angular",
    "Node.js",
    "HTML",
    "CSS",
    "SQL",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Machine Learning",
    "Deep Learning",
    "Artificial Intelligence",
    "Natural Language Processing",
    "NLP",
    "TensorFlow",
    "PyTorch",
    "Scikit-learn",
    "Pandas",
    "NumPy",
    "FastAPI",
    "Django",
    "Flask",
    "REST API",
    "Git",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "Linux",
]


matcher = PhraseMatcher(nlp.vocab, attr="LOWER")

patterns = [
    nlp.make_doc(skill)
    for skill in SKILL_TERMS
]

matcher.add("TECHNICAL_SKILLS", patterns)


# Education indicators.
EDUCATION_PATTERN = re.compile(
    r"\b(education|b\.?\s?tech|bachelor(?:'s)?|master(?:'s)?|"
    r"m\.?\s?tech|b\.?\s?sc|m\.?\s?sc|bca|mca|ph\.?\s?d|"
    r"degree|diploma|university|class\s*(?:xii|x|12|10)|"
    r"intermediate|graduat(?:e|ion)|ssc|hsc)\b",
    re.IGNORECASE,
)


# Recognized work-experience section headings.
EXPERIENCE_HEADINGS = {
    "EXPERIENCE",
    "WORK EXPERIENCE",
    "PROFESSIONAL EXPERIENCE",
    "EMPLOYMENT HISTORY",
    "WORK HISTORY",
    "INTERNSHIP",
    "INTERNSHIPS",
    "INTERNSHIP EXPERIENCE",
}


# Other section headings that stop experience collection.
OTHER_SECTION_HEADINGS = {
    "EDUCATION",
    "ACADEMIC QUALIFICATIONS",
    "SKILLS",
    "TECHNICAL SKILLS",
    "PROJECTS",
    "PERSONAL PROJECTS",
    "CERTIFICATIONS",
    "CERTIFICATES",
    "ACHIEVEMENTS",
    "AWARDS",
    "HONORS",
    "HONOURS",
    "LEADERSHIP",
    "POSITIONS OF RESPONSIBILITY",
    "SUMMARY",
    "PROFILE",
    "OBJECTIVE",
    "CAREER OBJECTIVE",
    "TOOLS",
    "LANGUAGES",
    "REFERENCES",
}


def normalize_heading(line: str) -> str:
    """Normalize a resume heading for comparison."""

    heading = re.sub(r"[^A-Z0-9 ]", "", line.upper())
    return " ".join(heading.split())


def extract_experience_evidence(text: str) -> list:
    """
    Collect text only from explicitly identified work-experience
    sections. Project and achievement sections are excluded.
    """

    experience = []
    inside_experience = False

    for line in text.splitlines():
        line = line.strip()

        if not line:
            continue

        heading = normalize_heading(line)

        if heading in EXPERIENCE_HEADINGS:
            inside_experience = True
            continue

        if heading in OTHER_SECTION_HEADINGS:
            inside_experience = False
            continue

        if inside_experience:
            if line not in experience:
                experience.append(line)

    return experience


PROJECT_HEADINGS = {
    "PROJECTS",
    "PERSONAL PROJECTS",
}

PROJECT_LINK_PATTERN = re.compile(
    r"^(github|live demo)(\s*\|\s*(github|live demo))*$",
    re.IGNORECASE,
)

TECHNOLOGIES_PATTERN = re.compile(
    r"^\s*technologies\s*:\s*(.*)$",
    re.IGNORECASE,
)


def extract_project_evidence(text: str) -> list:
    """
    Extract project titles, technologies and descriptions
    from the resume's Projects section.
    """

    projects = []
    inside_projects = False
    current_project = None

    def save_project():
        if current_project:
            current_project["description"] = " ".join(
                current_project.pop("description_points")
            )
            projects.append(current_project.copy())

    for line in text.splitlines():
        line = line.strip()

        if not line:
            continue

        heading = normalize_heading(line)

        if heading in PROJECT_HEADINGS:
            inside_projects = True
            continue

        if inside_projects and heading in OTHER_SECTION_HEADINGS:
            save_project()
            break

        if not inside_projects:
            continue

        # Ignore GitHub and demo links.
        if PROJECT_LINK_PATTERN.match(line):
            continue

        # Extract technologies.
        technology_match = TECHNOLOGIES_PATTERN.match(line)

        if technology_match:
            if current_project is not None:
                technology_text = technology_match.group(1)

                # Remove link labels that may appear on the same line.
                technology_text = re.sub(
                    r"\b(GitHub|Live Demo)\b",
                    "",
                    technology_text,
                    flags=re.IGNORECASE,
                )

                current_project["technologies"] = [
                    item.strip()
                    for item in technology_text.split(",")
                    if item.strip()
                ]

            continue

        # Extract project descriptions.
        if line.startswith(("•", "-", "*")):
            if current_project is not None:
                description = line.lstrip("•-* ").strip()

                if description:
                    current_project["description_points"].append(
                        description
                    )
            continue

        # A non-bullet, non-metadata line represents a project title.
        save_project()

        current_project = {
            "title": line,
            "technologies": [],
            "description_points": [],
        }

    else:
        if inside_projects:
            save_project()

    return projects


def get_skill_evidence(span) -> str:
    """
    Return focused source-text context around a matched skill.
    """

    sentence = span.sent

    start = max(sentence.start, span.start - 4)
    end = min(sentence.end, span.end + 4)

    return span.doc[start:end].text.strip()


def extract_candidate_information(text: str) -> dict:
    """
    Extract technical skills, education and experience
    evidence from the extracted resume text.

    This is an initial rule-based NLP implementation.
    Extracted information must be reviewed by the candidate.
    """

    if not text or not text.strip():
        raise ValueError("Resume text is empty")

    if len(text) > nlp.max_length:
        raise ValueError(
            "Resume text exceeds the supported NLP processing length"
        )

    doc = nlp(text)

    skills = {}
    education = []
    evidence_snippets = []

    # Identify technical skills and preserve focused source context.
    for match_id, start, end in matcher(doc):
        span = doc[start:end]
        skill = span.text.strip()
        key = skill.lower()

        if key not in skills:
            evidence = get_skill_evidence(span)

            skills[key] = {
                "name": skill,
                "evidence": evidence,
            }

            evidence_snippets.append({
                "category": "skill",
                "item": skill,
                "text": evidence,
            })

    # Identify education evidence.
    for sentence in doc.sents:
        sentence_text = sentence.text.strip()

        if not sentence_text:
            continue

        if EDUCATION_PATTERN.search(sentence_text):
            if sentence_text not in education:
                education.append(sentence_text)

                evidence_snippets.append({
                    "category": "education",
                    "item": "education_evidence",
                    "text": sentence_text,
                })

    # Identify experience only from actual work-experience sections.
    experience = extract_experience_evidence(text)

    for item in experience:
        evidence_snippets.append({
            "category": "experience",
            "item": "experience_evidence",
            "text": item,
        })

    # Identify projects from the Projects section.
    projects = extract_project_evidence(text)

    for project in projects:
        evidence_snippets.append({
            "category": "project",
            "item": project["title"],
            "text": (
                f"Technologies: {', '.join(project['technologies'])}. "
                f"{project['description']}"
            ),
        })
        
    return {
        "skills": list(skills.values()),
        "education": education,
        "experience": experience,
        "projects": projects,
        "evidence_snippets": evidence_snippets,
    }

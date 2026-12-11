
import re

import spacy
from spacy.matcher import PhraseMatcher


# Load the English NLP model once when the service starts.
nlp = spacy.load("en_core_web_sm")

# Initial technical skill vocabulary.
# We can expand this as the project develops.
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


EDUCATION_PATTERN = re.compile(
    r"\b(b\.?tech|bachelor|master|m\.?tech|"
    r"b\.?sc|m\.?sc|bca|mca|ph\.?d|"
    r"degree|diploma|university|college|"
    r"school|graduat(?:e|ion))\b",
    re.IGNORECASE,
)

EXPERIENCE_PATTERN = re.compile(
    r"\b(experience|experienced|intern|internship|"
    r"worked|working|employment|professional|"
    r"developer|engineer|analyst|consultant|"
    r"years? of experience|months? of experience)\b",
    re.IGNORECASE,
)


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
    experience = []
    evidence_snippets = []

    # Identify technical skills and preserve source sentences.
    for match_id, start, end in matcher(doc):
        span = doc[start:end]
        skill = span.text.strip()
        sentence = span.sent.text.strip()

        key = skill.lower()

        if key not in skills:
            skills[key] = {
                "name": skill,
                "evidence": sentence,
            }

            evidence_snippets.append({
                "category": "skill",
                "item": skill,
                "text": sentence,
            })

    # Identify education and experience evidence.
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

        if EXPERIENCE_PATTERN.search(sentence_text):
            if sentence_text not in experience:
                experience.append(sentence_text)

                evidence_snippets.append({
                    "category": "experience",
                    "item": "experience_evidence",
                    "text": sentence_text,
                })

    return {
        "skills": list(skills.values()),
        "education": education,
        "experience": experience,
        "evidence_snippets": evidence_snippets,
    }

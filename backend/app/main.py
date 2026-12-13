from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import Base, engine
from app.models.user import User
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.models.job import Job
from app.models.job_selection import JobSelection
from app.models.assessment_rubric import AssessmentRubric
from app.models.interview_config import InterviewConfig

from app.routers.auth import router as auth_router
from app.routers.resumes import router as resumes_router
from app.routers.interviews import router as interviews_router
from app.routers.jobs import router as jobs_router
from app.routers.job_matching import router as job_matching_router
from app.routers.job_selections import router as job_selections_router
from app.routers.assessment_rubrics import router as assessment_rubrics_router
from app.routers.interview_configs import router as interview_configs_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RecruitX API",
    description="AI-Driven Recruitment Automation System",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(resumes_router)
app.include_router(interviews_router)
app.include_router(jobs_router)
app.include_router(job_matching_router)
app.include_router(job_selections_router)
app.include_router(assessment_rubrics_router)
app.include_router(interview_configs_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to RecruitX API",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"database": "connected"}

    except Exception as error:
        return {
            "database": "connection failed",
            "detail": str(error)
        }

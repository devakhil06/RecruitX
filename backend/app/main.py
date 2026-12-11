from dotenv import load_dotenv
load_dotenv()
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.database import engine
from fastapi import FastAPI
from app.models.user import User
from app.database import Base, engine
from app.routers.auth import router as auth_router
from app.models.resume import Resume
from app.models.resume_profile import ResumeProfile
from app.routers.resumes import router as resumes_router
from app.routers.interviews import router as interviews_router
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
        return {"database": "connection failed", "detail": str(error)}

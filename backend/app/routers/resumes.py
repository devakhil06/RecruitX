
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.resume import Resume
from app.models.user import User
from app.routers.auth import require_role
from fastapi.responses import FileResponse

router = APIRouter(
    prefix="/api/v1/resumes",
    tags=["Resumes"]
)

# Maximum permitted resume size: 5 MB
MAX_FILE_SIZE = 5 * 1024 * 1024

# Store uploaded PDFs inside backend/uploads/resumes
UPLOAD_DIR = (
    Path(__file__).resolve().parents[2]
    / "uploads"
    / "resumes"
)

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    # Check PDF extension
    original_filename = (file.filename or "").strip()

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    # Read a maximum of 5 MB + 1 byte
    file_content = await file.read(MAX_FILE_SIZE + 1)

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB"
        )

    # Verify PDF file signature
    if not file_content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    # Generate a unique storage filename
    stored_filename = f"{uuid4().hex}.pdf"
    file_path = UPLOAD_DIR / stored_filename

    # Store only the filename, not the user's supplied path
    safe_original_filename = (
        original_filename.replace("\\", "/").split("/")[-1][:255]
    )

    try:
        file_path.write_bytes(file_content)

        new_resume = Resume(
            user_id=current_user.id,
            original_filename=safe_original_filename,
            stored_filename=stored_filename,
            file_path=str(file_path),
            content_type="application/pdf"
        )

        db.add(new_resume)
        db.commit()
        db.refresh(new_resume)

        return {
            "message": "Resume uploaded successfully",
            "resume": {
                "id": new_resume.id,
                "filename": new_resume.original_filename,
                "uploaded_at": new_resume.uploaded_at
            }
        }

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Resume upload failed"
        )

    finally:
        await file.close()


@router.get("/my-resume")
def get_my_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="No resume uploaded yet"
        )

    return {
        "id": resume.id,
        "filename": resume.original_filename,
        "uploaded_at": resume.uploaded_at,
        "content_type": resume.content_type
    }
    
@router.get("/download")
def download_my_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="No resume uploaded yet"
        )

    file_path = Path(resume.file_path)

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Resume file not found"
        )

    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=resume.original_filename
    )
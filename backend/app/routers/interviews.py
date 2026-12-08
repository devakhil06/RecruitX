
import os

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field


from livekit import api

from app.models.user import User
from app.routers.auth import require_role


router = APIRouter(
    prefix="/api/v1/interviews",
    tags=["Interviews"]
)


class InterviewTokenRequest(BaseModel):
    room_name: str = Field(
        min_length=1,
        max_length=100,
        pattern=r"^[A-Za-z0-9_-]+$"
    )


@router.post("/token")
def generate_interview_token(
    request: InterviewTokenRequest,
    current_user: User = Depends(require_role("candidate"))
):
    livekit_url = os.getenv("LIVEKIT_URL")
    api_key = os.getenv("LIVEKIT_API_KEY")
    api_secret = os.getenv("LIVEKIT_API_SECRET")

    if not livekit_url or not api_key or not api_secret:
        raise HTTPException(
            status_code=500,
            detail="LiveKit configuration is missing"
        )

    token = (
        api.AccessToken(api_key, api_secret)
        .with_identity(str(current_user.id))
        .with_name(current_user.full_name)
        .with_grants(
            api.VideoGrants(
                room_join=True,
                room=request.room_name
            )
        )
        .to_jwt()
    )

    return {
        "server_url": livekit_url,
        "participant_identity": str(current_user.id),
        "participant_name": current_user.full_name,
        "room_name": request.room_name,
        "token": token
    }

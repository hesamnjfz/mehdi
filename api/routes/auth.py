
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from core.config import ADMIN_USERNAME, ADMIN_PASSWORD_HASH
from core.security import verify_password, create_access_token

router = APIRouter()


class AdminLoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
async def admin_login(data: AdminLoginRequest):

    if not ADMIN_USERNAME or not ADMIN_PASSWORD_HASH:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Admin authentication is not configured"
        )

    if data.username != ADMIN_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    if not verify_password(data.password, ADMIN_PASSWORD_HASH):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    token = create_access_token(data.username)

    return {
        "access_token": token,
        "token_type": "bearer",
        "message": "Admin login successful"
    }

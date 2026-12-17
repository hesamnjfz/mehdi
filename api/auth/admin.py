
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from core.config import ADMIN_USERNAME, JWT_SECRET_KEY
from core.security import create_access_token

router = APIRouter()


class AdminLogin(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=8, max_length=128)


@router.post("/login")
async def admin_login(login_data: AdminLogin):
    if not ADMIN_USERNAME or not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin authentication is not configured"
        )

    if login_data.username != ADMIN_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    # Password verification will be connected after setting
    # a secure admin password hash.
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Admin password setup is pending"
    )

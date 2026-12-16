
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from database.db import get_db
from database.models import User

router = APIRouter()


class UserCreate(BaseModel):
    telegram_id: int
    full_name: str = Field(min_length=2, max_length=150)
    username: str | None = None


# Get all users
@router.get("/")
async def get_users(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(User).order_by(User.id.desc())
    )

    users = result.scalars().all()

    return [
        {
            "id": user.id,
            "telegram_id": user.telegram_id,
            "full_name": user.full_name,
            "username": user.username,
            "is_active": user.is_active
        }
        for user in users
    ]


# Get user statistics
@router.get("/stats")
async def get_user_stats(
    db: AsyncSession = Depends(get_db)
):
    total_result = await db.execute(
        select(func.count(User.id))
    )

    active_result = await db.execute(
        select(func.count(User.id)).where(
            User.is_active.is_(True)
        )
    )

    return {
        "total_users": total_result.scalar_one(),
        "active_users": active_result.scalar_one()
    }


# Create new user
@router.post("/")
async def create_user(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(User).where(
            User.telegram_id == user_data.telegram_id
        )
    )

    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This user already exists"
        )

    new_user = User(
        telegram_id=user_data.telegram_id,
        full_name=user_data.full_name,
        username=user_data.username
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return {
        "message": "User created successfully",
        "user_id": new_user.id,
        "full_name": new_user.full_name
    }

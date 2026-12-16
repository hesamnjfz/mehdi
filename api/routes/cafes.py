
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from database.db import get_db
from database.models import Cafe

router = APIRouter()


class CafeCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    address: str | None = None
    phone: str | None = None


class CafeUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    address: str | None = None
    phone: str | None = None


class CafeStatusUpdate(BaseModel):
    is_active: bool


# Get all cafes
@router.get("/")
async def get_cafes(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Cafe).order_by(Cafe.id.desc())
    )

    cafes = result.scalars().all()

    return [
        {
            "id": cafe.id,
            "name": cafe.name,
            "address": cafe.address,
            "phone": cafe.phone,
            "is_active": cafe.is_active
        }
        for cafe in cafes
    ]


# Cafe statistics
@router.get("/stats")
async def get_cafe_stats(
    db: AsyncSession = Depends(get_db)
):
    total_result = await db.execute(
        select(func.count(Cafe.id))
    )

    active_result = await db.execute(
        select(func.count(Cafe.id)).where(
            Cafe.is_active.is_(True)
        )
    )

    return {
        "total_cafes": total_result.scalar_one(),
        "active_cafes": active_result.scalar_one()
    }


# Create cafe
@router.post("/")
async def create_cafe(
    cafe_data: CafeCreate,
    db: AsyncSession = Depends(get_db)
):
    new_cafe = Cafe(
        name=cafe_data.name,
        address=cafe_data.address,
        phone=cafe_data.phone
    )

    db.add(new_cafe)
    await db.commit()
    await db.refresh(new_cafe)

    return {
        "message": "Cafe created successfully",
        "cafe_id": new_cafe.id,
        "name": new_cafe.name
    }


# Edit cafe information
@router.put("/{cafe_id}")
async def update_cafe(
    cafe_id: int,
    cafe_data: CafeUpdate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Cafe).where(Cafe.id == cafe_id)
    )

    cafe = result.scalar_one_or_none()

    if cafe is None:
        raise HTTPException(
            status_code=404,
            detail="Cafe not found"
        )

    cafe.name = cafe_data.name
    cafe.address = cafe_data.address
    cafe.phone = cafe_data.phone

    await db.commit()
    await db.refresh(cafe)

    return {
        "message": "Cafe updated successfully",
        "cafe_id": cafe.id,
        "name": cafe.name,
        "address": cafe.address,
        "phone": cafe.phone
    }


# Activate / Deactivate cafe
@router.patch("/{cafe_id}/status")
async def update_cafe_status(
    cafe_id: int,
    status_data: CafeStatusUpdate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Cafe).where(Cafe.id == cafe_id)
    )

    cafe = result.scalar_one_or_none()

    if cafe is None:
        raise HTTPException(
            status_code=404,
            detail="Cafe not found"
        )

    cafe.is_active = status_data.is_active

    await db.commit()
    await db.refresh(cafe)

    return {
        "message": "Cafe status updated successfully",
        "cafe_id": cafe.id,
        "is_active": cafe.is_active
    }

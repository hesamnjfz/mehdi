from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
async def health_check():
    return {
        "status": "ok",
        "project": "CafeConnect V2",
        "version": "2.0.0",
        "message": "API is running successfully"
    }
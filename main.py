
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import APP_NAME, APP_VERSION, ALLOWED_ORIGINS
from api.routes.auth import router as auth_router
from api.routes.health import router as health_router
from api.routes.users import router as users_router
from api.routes.cafes import router as cafes_router

app = FastAPI(
    title=APP_NAME,
    description="Cafe Management System API",
    version=APP_VERSION
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(users_router, prefix="/api/users", tags=["Users"])
app.include_router(cafes_router, prefix="/api/cafes", tags=["Cafes"])
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])

@app.get("/")
async def home():
    return {
        "message": "CafeConnect V2 is running!",
        "status": "online"
    }

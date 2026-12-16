
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes.health import router as health_router
from api.routes.users import router as users_router
from api.routes.cafes import router as cafes_router
app = FastAPI(
    title="CafeConnect V2",
    description="Cafe Management System API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(users_router, prefix="/api/users", tags=["Users"])
app.include_router(cafes_router, prefix="/api/cafes", tags=["Cafes"])

@app.get("/")
async def home():
    return {
        "message": "CafeConnect V2 is running!",
        "status": "online"
    }

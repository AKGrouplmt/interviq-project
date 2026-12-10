
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.connection import (
    connect_to_mongodb,
    close_mongodb_connection
)
from app.routes.interview import router as interview_router
from app.routes.auth import router as auth_router
from app.routes.profile import router as profile_router
from app.routes.admin import router as admin_router
from app.routes.resume import router as resume_router


@asynccontextmanager
async def lifespan(app: FastAPI):

    connect_to_mongodb()

    yield

    close_mongodb_connection()


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(interview_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(profile_router)
app.include_router(resume_router)

@app.get("/")
def home():

    return {
        "message": "Welcome to INTERVIQ API",
        "status": "Running"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy"
    }

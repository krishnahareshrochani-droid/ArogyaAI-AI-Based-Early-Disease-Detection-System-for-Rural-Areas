"""ArogyaAI FastAPI application entrypoint."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import engine, Base
from . import models  # noqa: F401  (ensure models registered on Base.metadata)
from .routes import auth, health_records, health_centres, models as model_routes, analytics

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ArogyaAI Backend",
    description="Privacy-first API for anonymised rural health screening data.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(health_records.router)
app.include_router(health_centres.router)
app.include_router(model_routes.router)
app.include_router(analytics.router)


@app.get("/health", tags=["meta"])
def health():
    return {"status": "ok", "service": "arogyaai-backend", "environment": settings.environment}


@app.get("/", tags=["meta"])
def root():
    return {"service": "ArogyaAI", "docs": "/docs"}

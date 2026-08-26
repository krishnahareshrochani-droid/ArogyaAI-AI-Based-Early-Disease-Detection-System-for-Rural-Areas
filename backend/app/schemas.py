"""Pydantic request/response schemas."""
from typing import Any, Optional
from pydantic import BaseModel, Field


# -------------------------------- Auth -----------------------------------

class TokenRequest(BaseModel):
    worker_id: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class WorkerCreate(BaseModel):
    worker_id: str
    name: Optional[str] = None
    village: Optional[str] = None
    password: str


# --------------------------- Health records -------------------------------

class HealthRecordIn(BaseModel):
    id: str
    disease: str
    method: str = "symptom"
    inputs: dict[str, Any]
    risk_percent: int
    risk_level: str
    confidence: float
    hb: Optional[float] = None
    contributing_factors: list[str] = []
    village: Optional[str] = None
    age_bucket: Optional[str] = None
    consent: bool = Field(False, description="Explicit user cloud-sync consent.")


class HealthRecordOut(BaseModel):
    id: str
    disease: str
    risk_percent: int
    risk_level: str
    confidence: float
    village_bucket: Optional[str] = None
    created_at: Optional[str] = None


# --------------------------- Health centres -------------------------------

class HealthCentreIn(BaseModel):
    id: str
    name: str
    type: str
    lat: float
    lng: float
    phone: Optional[str] = None
    open_hours: Optional[str] = None
    services: list[str] = []
    asha_contact: Optional[str] = None


class HealthCentreOut(BaseModel):
    id: str
    name: str
    type: str
    lat: float
    lng: float
    phone: Optional[str] = None
    open_hours: Optional[str] = None
    services: list[str] = []
    asha_contact: Optional[str] = None
    distance_km: Optional[float] = None


# ----------------------------- Model versions -----------------------------

class ModelVersionOut(BaseModel):
    disease: str
    version: int
    filename: str
    accuracy: Optional[float] = None
    size_bytes: Optional[int] = None
    download_url: str


# ------------------------------- Analytics --------------------------------

class DiseaseTrendPoint(BaseModel):
    period: str
    disease: str
    count: int
    high_risk: int
    avg_risk: float


class SyncResponse(BaseModel):
    received: int
    rejected: int
    reason: Optional[str] = None

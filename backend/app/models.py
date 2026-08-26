"""SQLAlchemy ORM models."""
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Text, JSON, ForeignKey
)
from sqlalchemy.sql import func

from .database import Base


class User(Base):
    """ASHA worker / dashboard user (NOT the anonymous app user)."""
    __tablename__ = "users"

    id = Column(String(36), primary_key=True)
    worker_id = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=True)
    village = Column(String(200), nullable=True)
    password_hash = Column(String(200), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class HealthRecord(Base):
    """Anonymised screening record. Sensitive fields stored AES-256 encrypted."""
    __tablename__ = "health_records"

    id = Column(String(36), primary_key=True)
    disease = Column(String(32), index=True, nullable=False)
    method = Column(String(16), default="symptom")
    # inputs stored as encrypted JSON (symptom answers only, no PII)
    inputs_enc = Column(Text, nullable=True)
    risk_percent = Column(Integer, nullable=False)
    risk_level = Column(String(16), nullable=False)
    confidence = Column(Float, nullable=False)
    hb = Column(Float, nullable=True)
    contributing_factors_enc = Column(Text, nullable=True)
    # Only broad geo bucket + age bucket stored for analytics (DPDP-minimal).
    village_bucket = Column(String(200), nullable=True)
    age_bucket = Column(String(16), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    source = Column(String(32), default="app")


class HealthCentre(Base):
    """Government health facility (PHC/CHC/District Hospital/ASHA)."""
    __tablename__ = "health_centres"

    id = Column(String(36), primary_key=True)
    name = Column(String(300), nullable=False)
    type = Column(String(32), index=True, nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    phone = Column(String(32), nullable=True)
    open_hours = Column(String(120), nullable=True)
    services = Column(JSON, nullable=True)
    asha_contact = Column(String(120), nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now())


class ModelVersion(Base):
    """TFLite model version metadata served to the app for OTA updates."""
    __tablename__ = "model_versions"

    id = Column(String(36), primary_key=True)
    disease = Column(String(32), index=True, nullable=False)
    version = Column(Integer, nullable=False)
    filename = Column(String(200), nullable=False)
    accuracy = Column(Float, nullable=True)
    size_bytes = Column(Integer, nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now())


class AuditLog(Base):
    """Audit trail of any data access (DPDP Act 2023 compliance)."""
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True)
    actor = Column(String(120), nullable=False)
    action = Column(String(120), nullable=False)
    detail = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

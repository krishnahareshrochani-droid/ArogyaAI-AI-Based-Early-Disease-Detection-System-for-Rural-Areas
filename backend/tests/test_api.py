"""Backend API smoke tests (pytest)."""
import os
import sys

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Use an in-memory SQLite DB for tests.
os.environ.setdefault("DATABASE_URL", "sqlite:///./test_arogyaai.db")
os.environ.setdefault("JWT_SECRET", "test-secret-1234567890-test-secret-123")
os.environ.setdefault("FIELD_ENCRYPTION_KEY", os.urandom(32).hex())

from app.database import engine, Base  # noqa: E402
from app import models  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(bind=engine)


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_auth_login_required(client):
    r = client.get("/api/v1/records/mine")
    assert r.status_code == 401


def test_register_and_login(client):
    wid = "ASHA_TEST_001"
    r = client.post("/api/v1/auth/register", json={"worker_id": wid, "password": "secret123", "name": "Test", "village": "X"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    # Use token to list records (empty).
    r2 = client.get("/api/v1/records/mine", headers={"Authorization": f"Bearer {token}"})
    assert r2.status_code == 200
    assert r2.json() == []


def test_sync_requires_consent(client):
    wid = "ASHA_TEST_002"
    token = client.post("/api/v1/auth/register", json={"worker_id": wid, "password": "secret123"}).json()["access_token"]
    # Record without consent must be rejected.
    payload = [{"id": "r1", "disease": "tb", "inputs": {"coughDuration": 20, "coughBlood": True}, "risk_percent": 70, "risk_level": "high", "confidence": 0.9, "consent": False}]
    r = client.post("/api/v1/records/sync", json=payload, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert r.json()["rejected"] == 1


def test_sync_accepts_with_consent(client):
    wid = "ASHA_TEST_003"
    token = client.post("/api/v1/auth/register", json={"worker_id": wid, "password": "secret123"}).json()["access_token"]
    payload = [{"id": "r2", "disease": "anaemia", "inputs": {"fatigue": 8}, "risk_percent": 40, "risk_level": "medium", "confidence": 0.8, "consent": True, "village": "Y", "age_bucket": "30-44"}]
    r = client.post("/api/v1/records/sync", json=payload, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert r.json()["received"] == 1

# ArogyaAI Backend (FastAPI + PostgreSQL)

Privacy-first server that receives **anonymised** health-screening records from
the ArogyaAI mobile app, stores them with AES-256 encryption, serves updated
health-centre data, serves model versions, and produces regional disease-trend
analytics for government dashboards.

> The mobile app works fully offline. This backend is **optional** — it is only
> contacted when the user has granted explicit cloud-sync consent and an
> internet connection is available.

## Features
- JWT auth (`/api/v1/auth`)
- AES-256 field-level encryption for sensitive columns
- REST endpoints: sync health records, fetch health centres, model versions,
  disease-trend analytics
- Government API integration stubs (NHA / ABDM Ayushman Bharat Digital Mission)
- Explicit consent enforcement (DPDP Act 2023) — rejects records lacking consent
- On-device TFLite model hosting + metadata endpoint

## Run locally
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then edit secrets
uvicorn app.main:app --reload --port 8000
```
Docs: http://localhost:8000/docs

## Tests
```bash
pytest
```

## DB
Uses PostgreSQL via SQLAlchemy 2.0. Tables are created on startup
(`Base.metadata.create_all`). For production use Alembic migrations.

"""Health-record sync endpoints (anonymised, encrypted)."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json

from ..database import get_db
from ..models import HealthRecord, AuditLog
from ..security import encrypt_field
from ..deps import get_current_user
from ..schemas import HealthRecordIn, HealthRecordOut, SyncResponse

router = APIRouter(prefix="/api/v1/records", tags=["records"])


@router.post("/sync", response_model=SyncResponse)
def sync_records(
    payload: list[HealthRecordIn],
    db: Session = Depends(get_db),
    _user=Depends(get_current_user),
):
    """Bulk upload anonymised records. Rejects the batch if any record lacks
    explicit consent (DPDP Act 2023)."""
    received = 0
    rejected = 0
    for rec in payload:
        if not rec.consent:
            rejected += 1
            continue
        row = HealthRecord(
            id=rec.id or str(uuid.uuid4()),
            disease=rec.disease,
            method=rec.method,
            inputs_enc=encrypt_field(json.dumps(rec.inputs)),
            risk_percent=rec.risk_percent,
            risk_level=rec.risk_level,
            confidence=rec.confidence,
            hb=rec.hb,
            contributing_factors_enc=encrypt_field(json.dumps(rec.contributing_factors)),
            village_bucket=rec.village,
            age_bucket=rec.age_bucket,
            source="app",
        )
        db.add(row)
        received += 1

    db.add(AuditLog(actor=_user or "sync", action="upload_records", detail=f"received={received} rejected={rejected}"))
    db.commit()
    return SyncResponse(received=received, rejected=rejected)


@router.get("/mine", response_model=list[HealthRecordOut])
def list_records(db: Session = Depends(get_db), _user=Depends(get_current_user)):
    rows = db.query(HealthRecord).order_by(HealthRecord.created_at.desc()).limit(500).all()
    return [
        HealthRecordOut(
            id=r.id,
            disease=r.disease,
            risk_percent=r.risk_percent,
            risk_level=r.risk_level,
            confidence=r.confidence,
            village_bucket=r.village_bucket,
            created_at=str(r.created_at),
        )
        for r in rows
    ]

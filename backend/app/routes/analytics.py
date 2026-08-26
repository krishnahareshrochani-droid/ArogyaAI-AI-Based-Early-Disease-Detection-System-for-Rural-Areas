"""Regional disease-trend analytics for government dashboards."""
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import HealthRecord

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])


@router.get("/trends", response_model=list[dict])
def trends(
    disease: str = Query(...),
    months: int = Query(6, ge=1, le=24),
    db: Session = Depends(get_db),
):
    """Monthly screening counts + high-risk share for a disease."""
    now = datetime.utcnow()
    out = []
    for i in range(months - 1, -1, -1):
        start = (now - timedelta(days=30 * (i + 1))).replace(day=1)
        end = now - timedelta(days=30 * i)
        rows = (
            db.query(HealthRecord)
            .filter(HealthRecord.disease == disease)
            .filter(HealthRecord.created_at >= start)
            .filter(HealthRecord.created_at < end)
            .all()
        )
        count = len(rows)
        high = sum(1 for r in rows if r.risk_level == "high")
        avg = round(sum(r.risk_percent for r in rows) / count, 1) if count else 0.0
        out.append(
            {
                "period": start.strftime("%Y-%m"),
                "disease": disease,
                "count": count,
                "high_risk": high,
                "avg_risk": avg,
            }
        )
    return out


@router.get("/summary")
def summary(db: Session = Depends(get_db)):
    """Aggregate counts per disease (privacy-safe, no PII)."""
    rows = db.query(HealthRecord.disease, func.count(), func.avg(HealthRecord.risk_percent)).group_by(HealthRecord.disease).all()
    return [
        {"disease": d, "total": int(c), "avg_risk": round(float(a), 1)} for d, c, a in rows
    ]

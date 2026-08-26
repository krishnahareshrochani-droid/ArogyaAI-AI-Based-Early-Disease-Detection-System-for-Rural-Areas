"""Health-centre lookup (geo-radius) + government data refresh."""
import math

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import HealthCentre
from ..schemas import HealthCentreOut
from ..services.gov_api import fetch_health_facilities

router = APIRouter(prefix="/api/v1/health-centres", tags=["health-centres"])


def _haversine(lat1, lon1, lat2, lon2):
    R = 6371
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


@router.get("", response_model=list[HealthCentreOut])
def get_centres(
    lat: float = Query(...),
    lng: float = Query(...),
    radius_km: float = 100,
    db: Session = Depends(get_db),
):
    rows = db.query(HealthCentre).all()
    out = []
    for c in rows:
        d = _haversine(lat, lng, c.lat, c.lng)
        if d <= radius_km:
            out.append(
                HealthCentreOut(
                    id=c.id,
                    name=c.name,
                    type=c.type,
                    lat=c.lat,
                    lng=c.lng,
                    phone=c.phone,
                    open_hours=c.open_hours,
                    services=c.services or [],
                    asha_contact=c.asha_contact,
                    distance_km=d,
                )
            )
    return sorted(out, key=lambda x: x.distance_km)


@router.post("/refresh")
async def refresh_from_gov(state: str | None = Query(None)):
    """Pull the latest facilities from the NHA API and merge into the DB."""
    facilities = await fetch_health_facilities(state)
    return {"fetched": len(facilities), "note": "call cache-write endpoint or seed script to persist"}

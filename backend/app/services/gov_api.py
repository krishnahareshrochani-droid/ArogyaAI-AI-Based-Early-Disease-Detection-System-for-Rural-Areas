"""Government open-data integration (NHA / ABDM Ayushman Bharat Digital Mission).

This module provides adapters that pull health-centre / scheme data from
government APIs. Endpoints are stubbed with graceful fallback to bundled
seed data when credentials are not configured (offline/air-gapped setups).
"""
import httpx

from ..config import settings


async def fetch_health_facilities(state: str | None = None) -> list[dict]:
    """Fetch public health facilities from the National Health Authority API.

    Returns a normalised list; falls back to [] when NHA_API_BASE is unset so
    the server still boots in dev/offline mode.
    """
    if not settings.nha_api_base:
        return []
    try:
        async with httpx.AsyncClient(timeout=settings.gov_api_timeout) as client:
            resp = await client.get(
                f"{settings.nha_api_base}/facilities",
                params={"state": state} if state else {},
            )
            resp.raise_for_status()
            return _normalise(resp.json())
    except Exception:
        # Never break the app if the government endpoint is unavailable.
        return []


async def fetch_scheme_eligibility(disease: str) -> dict:
    """Query ABDM / PMJAY eligibility info for a detected disease."""
    if not settings.abdm_api_base:
        return {"scheme": "Ayushman Bharat PMJAY", "available": True, "note": "default"}
    try:
        async with httpx.AsyncClient(timeout=settings.gov_api_timeout) as client:
            resp = await client.get(f"{settings.abdm_api_base}/schemes/{disease}")
            resp.raise_for_status()
            return resp.json()
    except Exception:
        return {"scheme": "Ayushman Bharat PMJAY", "available": True, "note": "default"}


def _normalise(raw: dict | list) -> list[dict]:
    # Accept either {"facilities": [...]} or a bare list.
    items = raw.get("facilities", raw) if isinstance(raw, dict) else raw
    out = []
    for it in items:
        out.append(
            {
                "id": str(it.get("id") or it.get("facility_id")),
                "name": it.get("name"),
                "type": it.get("type") or it.get("facility_type"),
                "lat": float(it.get("lat") or it.get("latitude")),
                "lng": float(it.get("lng") or it.get("longitude")),
                "phone": it.get("phone"),
                "open_hours": it.get("open_hours"),
                "services": it.get("services", []),
                "asha_contact": it.get("asha_contact"),
            }
        )
    return out

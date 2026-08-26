"""Seed script: populate sample health centres (offline fallback data).

Run after the DB is created:
    python seed_data.py
"""
import json
import os
import sys

from app.database import SessionLocal, engine, Base
from app import models  # noqa
from app.models import HealthCentre

# Sample PHC/CHC/District Hospital/ASHA points around Maharashtra (demo).
SAMPLE = [
    {"id": "phc-001", "name": "Primary Health Centre, Wagholi", "type": "phc", "lat": 18.575, "lng": 73.945, "phone": "108", "open_hours": "09:00-17:00", "services": ["TB test", "Immunisation", "ANC"], "asha_contact": "ASHA Sunita 98xxx"},
    {"id": "chc-001", "name": "Community Health Centre, Shirur", "type": "chc", "lat": 18.845, "lng": 74.375, "phone": "108", "open_hours": "24x7", "services": ["X-ray", "Lab", "Delivery"], "asha_contact": "ASHA Kavita 98xxx"},
    {"id": "dh-001", "name": "District Hospital, Pune", "type": "district_hospital", "lat": 18.516, "lng": 73.856, "phone": "108", "open_hours": "24x7", "services": ["All specialties", "ICU"], "asha_contact": None},
    {"id": "phc-002", "name": "Primary Health Centre, Daund", "type": "phc", "lat": 18.460, "lng": 74.580, "phone": "108", "open_hours": "09:00-17:00", "services": ["TB test", "Nutrition"], "asha_contact": "ASHA Meena 98xxx"},
    {"id": "asha-001", "name": "ASHA Worker - Village Khadki", "type": "asha", "lat": 18.560, "lng": 73.850, "phone": "98xxx", "open_hours": "08:00-20:00", "services": ["Home visits", "Screening"], "asha_contact": "ASHA Radha 98xxx"},
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        for c in SAMPLE:
            exists = db.query(HealthCentre).filter(HealthCentre.id == c["id"]).first()
            if not exists:
                db.add(HealthCentre(**c))
        db.commit()
        print(f"Seeded {len(SAMPLE)} health centres.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()

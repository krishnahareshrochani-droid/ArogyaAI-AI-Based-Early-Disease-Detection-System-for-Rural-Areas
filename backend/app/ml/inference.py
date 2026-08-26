"""Server-side ML inference & model metadata.

Mirrors the on-device scoring used by the app so the backend can, e.g., validate
uploaded results or serve a fallback. Real deployments load the same quantized
TFLite models produced by /ml_training.
"""
import json
import os

import numpy as np

from ..config import settings

# Import the shared scoring logic used by the mobile heuristic for parity.
try:
    import sys
    sys.path.append(os.path.join(os.path.dirname(__file__), "..", "..", "..", "src", "services", "ml"))
    from riskUtils import SCORERS  # type: ignore
except Exception:
    SCORERS = None


def score(disease: str, inputs: dict) -> dict:
    if SCORERS is None:
        return {"disease": disease, "risk_percent": 0, "available": False}
    return SCORERS[disease](inputs)


def list_model_versions(db) -> list[dict]:
    from ..models import ModelVersion

    rows = db.query(ModelVersion).all()
    return [
        {
            "disease": r.disease,
            "version": r.version,
            "filename": r.filename,
            "accuracy": r.accuracy,
            "size_bytes": r.size_bytes,
            "download_url": f"/api/v1/models/{r.disease}/download",
        }
        for r in rows
    ]


def model_path(disease: str) -> str | None:
    base = settings.models_dir
    for ext in ("tflite", "onnx"):
        p = os.path.join(base, f"{disease}.{ext}")
        if os.path.exists(p):
            return p
    return None

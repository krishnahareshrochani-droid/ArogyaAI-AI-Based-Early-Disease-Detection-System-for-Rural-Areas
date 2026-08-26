"""Model version metadata + download (OTA model updates to the app)."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ModelVersion
from ..ml.inference import list_model_versions, model_path

router = APIRouter(prefix="/api/v1/models", tags=["models"])


@router.get("/versions")
def versions(db: Session = Depends(get_db)):
    return list_model_versions(db)


@router.get("/{disease}/download")
def download(disease: str, db: Session = Depends(get_db)):
    path = model_path(disease)
    if not path:
        raise HTTPException(status_code=404, detail="Model not available")
    return FileResponse(path, filename=f"{disease}.tflite", media_type="application/octet-stream")

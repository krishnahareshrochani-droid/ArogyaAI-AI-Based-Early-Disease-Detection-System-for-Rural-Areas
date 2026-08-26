"""Authentication & worker management."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid

from ..database import get_db
from ..models import User
from ..security import create_access_token, hash_password, verify_password
from ..deps import get_current_user
from ..schemas import TokenRequest, TokenResponse, WorkerCreate

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _get_worker(db: Session, worker_id: str) -> User | None:
    return db.query(User).filter(User.worker_id == worker_id).first()


@router.post("/login", response_model=TokenResponse)
def login(req: TokenRequest, db: Session = Depends(get_db)):
    user = _get_worker(db, req.worker_id)
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token(subject=user.worker_id, extra={"role": "asha"})
    return TokenResponse(access_token=token)


@router.post("/register", response_model=TokenResponse)
def register(req: WorkerCreate, db: Session = Depends(get_db)):
    if _get_worker(db, req.worker_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Worker already exists")
    user = User(
        id=str(uuid.uuid4()),
        worker_id=req.worker_id,
        name=req.name,
        village=req.village,
        password_hash=hash_password(req.password),
    )
    db.add(user)
    db.commit()
    token = create_access_token(subject=user.worker_id, extra={"role": "asha"})
    return TokenResponse(access_token=token)


@router.get("/me")
def me(user=Depends(get_current_user)):
    return {"worker_id": user}

"""Security: JWT auth + AES-256-GCM field encryption.

- Passwords hashed with bcrypt (passlib).
- JWT issued for ASHA workers / dashboards (not the anonymous app path).
- Sensitive health columns encrypted with AES-256-GCM using a key that never
  leaves the server and is provided via environment config.
"""
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

import bcrypt
import jwt
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from .config import settings


# ------------------------------- Passwords --------------------------------

def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode(), hashed.encode())
    except ValueError:
        return False


# ----------------------------------- JWT -----------------------------------

def create_access_token(subject: str, extra: Optional[dict] = None, minutes: Optional[int] = None) -> str:
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=minutes or settings.access_token_expire_minutes
    )
    payload: dict[str, Any] = {"sub": subject, "exp": expire}
    if extra:
        payload.update(extra)
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict:
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])


# --------------------------- Field encryption ------------------------------

def _aesgcm() -> AESGCM:
    key = bytes.fromhex(settings.field_encryption_key)
    if len(key) != 32:
        raise ValueError("FIELD_ENCRYPTION_KEY must be 32 bytes (64 hex chars).")
    return AESGCM(key)


def encrypt_field(plaintext: str) -> str:
    """Encrypt a string -> base64( nonce || ciphertext )."""
    import base64
    import os

    aes = _aesgcm()
    nonce = os.urandom(12)
    ct = aes.encrypt(nonce, plaintext.encode(), None)
    return base64.b64encode(nonce + ct).decode()


def decrypt_field(payload: str) -> str:
    """Reverse of encrypt_field."""
    import base64

    aes = _aesgcm()
    raw = base64.b64decode(payload)
    nonce, ct = raw[:12], raw[12:]
    return aes.decrypt(nonce, ct, None).decode()

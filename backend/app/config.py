"""Application configuration via environment variables / .env file."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    api_host: str = "0.0.0.0"
    api_port: int = 8000
    environment: str = "development"

    jwt_secret: str = "change-me-to-a-long-random-secret-string"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    # 32-byte (64 hex chars) AES-256 key for field-level encryption.
    field_encryption_key: str = "0" * 64

    database_url: str = "postgresql://arogyaai:arogyaai@localhost:5432/arogyaai"

    nha_api_base: str = ""
    abdm_api_base: str = ""
    gov_api_timeout: float = 10.0

    models_dir: str = "./app/ml/tflite_models"

    # CORS origins allowed to call the API (mobile app domains / dashboards).
    cors_origins: list[str] = ["*"]


settings = Settings()

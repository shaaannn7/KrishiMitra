"""
KrishiMitra Configuration Settings
"""
from pydantic_settings import BaseSettings
from typing import Optional
import secrets


class Settings(BaseSettings):
    # App
    APP_NAME: str = "KrishiMitra"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Security
    SECRET_KEY: str = secrets.token_urlsafe(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://krishimitra:password@localhost:5432/krishimitra_db"
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 10

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    CACHE_TTL: int = 3600

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,https://krishimitra.in"

    # Weather API
    OPENWEATHER_API_KEY: str = ""
    WEATHER_CACHE_TTL: int = 1800  # 30 minutes

    # AI
    OPENAI_API_KEY: str = ""
    GOOGLE_AI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""

    # SMS
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""

    # OTP Sender
    OTP_SENDER_URL: str = "http://otp_sender:3000"
    OTP_SENDER_API_KEY: str = "my-super-secret-otp-api-key"

    # Email
    SENDGRID_API_KEY: str = ""
    FROM_EMAIL: str = "noreply@krishimitra.in"

    # AWS S3
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_REGION: str = "ap-south-1"
    S3_BUCKET_NAME: str = "krishimitra-documents"

    # Firebase
    FIREBASE_CREDENTIALS_PATH: Optional[str] = None

    # Rate Limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW: int = 60

    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    # Payment
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""

    # Agmarknet
    AGMARKNET_API_KEY: str = ""
    AGMARKNET_BASE_URL: str = "https://agmarknet.gov.in/api"

    # OTP
    OTP_EXPIRE_MINUTES: int = 5
    OTP_LENGTH: int = 6

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

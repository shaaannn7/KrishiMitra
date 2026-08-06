"""
Authentication Service
"""
import random
import string
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Tuple
from loguru import logger
import redis

from app.config import settings
from app.core.security import create_access_token, create_refresh_token, decode_token as jose_decode_token
from app.core.exceptions import OTPExpiredException, OTPInvalidException, AuthException

# In-memory fallback if Redis is not available
_local_otp_store: Dict[str, Tuple[str, datetime]] = {}

def get_redis_client() -> Optional[redis.Redis]:
    """Helper to get a Redis connection, returning None if connection fails."""
    try:
        client = redis.from_url(settings.REDIS_URL, decode_responses=True)
        # Ping to check connection
        client.ping()
        return client
    except Exception as e:
        logger.warning(f"Failed to connect to Redis. Using in-memory fallback: {e}")
        return None

def generate_otp() -> str:
    """Generate a random numeric OTP code of specified length."""
    length = settings.OTP_LENGTH
    return "".join(random.choices(string.digits, k=length))

def store_otp(phone: str, otp_code: str) -> None:
    """Store the OTP code in Redis, or in-memory fallback if Redis is down."""
    expires_in_seconds = settings.OTP_EXPIRE_MINUTES * 60
    redis_client = get_redis_client()
    
    if redis_client:
        try:
            key = f"otp:{phone}"
            redis_client.setex(key, expires_in_seconds, otp_code)
            logger.info(f"OTP for {phone} stored in Redis (expires in {settings.OTP_EXPIRE_MINUTES}m)")
            return
        except Exception as e:
            logger.error(f"Redis store failed, falling back to memory: {e}")
            
    # Fallback to local dict store
    expiry_time = datetime.now(timezone.utc) + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
    _local_otp_store[phone] = (otp_code, expiry_time)
    logger.info(f"OTP for {phone} stored in memory (expires in {settings.OTP_EXPIRE_MINUTES}m)")

def verify_otp(phone: str, otp_code: str) -> bool:
    """Verify the OTP code against stored value in Redis or memory fallback."""
    # Development test code bypass if DEBUG mode is active
    if settings.DEBUG and otp_code == "123456":
        logger.info(f"Test OTP code 123456 accepted for {phone} in DEBUG mode")
        return True

    redis_client = get_redis_client()
    if redis_client:
        try:
            key = f"otp:{phone}"
            stored_code = redis_client.get(key)
            if stored_code and stored_code == otp_code:
                redis_client.delete(key)
                return True
            return False
        except Exception as e:
            logger.error(f"Redis OTP lookup failed: {e}")

    # Fallback to local memory store
    if phone in _local_otp_store:
        stored_code, expiry_time = _local_otp_store[phone]
        if datetime.now(timezone.utc) <= expiry_time:
            if stored_code == otp_code:
                del _local_otp_store[phone]
                return True
        else:
            del _local_otp_store[phone]

    return False

def create_jwt_tokens(user_id: str) -> Dict[str, str]:
    """Generate both access and refresh tokens for a user."""
    access_token = create_access_token(subject=user_id)
    refresh_token = create_refresh_token(subject=user_id)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

def decode_token(token: str) -> dict:
    """Wrapper around core decode_token."""
    return jose_decode_token(token)

async def send_sms_otp(phone: str, otp_code: str) -> bool:
    """Send SMS OTP - bypassed for testing and login convenience."""
    logger.info(f"[BYPASS OTP SEND] To: {phone} | Code: {otp_code}")
    return True

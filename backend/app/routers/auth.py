"""
Authentication API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.sql import func
from loguru import logger
import uuid
from datetime import datetime, timezone

from app.database import get_db
from app.core.dependencies import DBSession
from app.core.security import create_access_token, create_refresh_token, decode_token
from app.core.exceptions import AuthException, OTPExpiredException, OTPInvalidException
from app.models.user import User
from app.schemas.auth import SendOTPRequest, VerifyOTPRequest, TokenResponse, RefreshTokenRequest
from app.services import auth_service

router = APIRouter()

@router.post("/send-otp", status_code=status.HTTP_200_OK)
async def send_otp(payload: SendOTPRequest, db: DBSession):
    """
    Generate and send a 6-digit OTP code to the requested phone number.
    """
    phone = payload.phone
    otp_code = auth_service.generate_otp()
    
    # Store in Redis/memory
    auth_service.store_otp(phone, otp_code)
    
    # Send SMS (with logger fallback)
    await auth_service.send_sms_otp(phone, otp_code)
    
    return {"message": "OTP sent successfully", "phone": phone}

@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(payload: VerifyOTPRequest, db: DBSession):
    """
    Verify OTP code. If correct, register the user (if new) or log them in.
    """
    phone = payload.phone
    otp_code = payload.otp_code
    
    # Verify OTP code
    is_valid = auth_service.verify_otp(phone, otp_code)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP code"
        )
    
    # Check if user already exists
    stmt = select(User).where(User.phone == phone)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()
    
    if not user:
        # Create a new user (onboarding details will be updated later)
        user = User(
            id=uuid.uuid4(),
            phone=phone,
            is_verified=True,
            is_active=True,
            created_at=func.now() if hasattr(User, 'created_at') else datetime.now(timezone.utc)
        )
        db.add(user)
        logger.info(f"Registered new user for phone {phone}")
    else:
        # Mark as verified
        user.is_verified = True
        user.last_login = datetime.now(timezone.utc)
        
    await db.commit()
    await db.refresh(user)
    
    # Generate tokens
    tokens = auth_service.create_jwt_tokens(str(user.id))
    return TokenResponse(**tokens)

@router.post("/refresh", response_model=TokenResponse)
async def refresh_tokens(payload: RefreshTokenRequest, db: DBSession):
    """
    Refresh access and refresh tokens using a valid refresh token.
    """
    refresh_token = payload.refresh_token
    try:
        decoded = decode_token(refresh_token)
        if decoded.get("type") != "refresh":
            raise AuthException(detail="Invalid token type", error_code="INVALID_TOKEN")
        
        user_id = decoded.get("sub")
        if not user_id:
            raise AuthException(detail="Subject not found in token", error_code="INVALID_SUBJECT")
            
        # Verify user exists
        stmt = select(User).where(User.id == uuid.UUID(user_id))
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        
        if not user or not user.is_active:
            raise HTTPException(status_code=403, detail="User is inactive or not found")
            
        # Create new tokens
        tokens = auth_service.create_jwt_tokens(str(user.id))
        return TokenResponse(**tokens)
        
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise AuthException(detail=f"Refresh failed: {str(e)}", error_code="REFRESH_FAILED")

@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout():
    """
    Log out the user. The client should discard the stored tokens.
    """
    return {"message": "Logged out successfully"}

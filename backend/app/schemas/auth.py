"""
Authentication Pydantic Schemas
"""
from pydantic import BaseModel, Field, field_validator
import re

class SendOTPRequest(BaseModel):
    phone: str = Field(..., description="Phone number with country code, e.g. +919876543210")

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        # Simple phone validation check (basic format check)
        pattern = r"^\+?[1-9]\d{1,14}$"
        if not re.match(pattern, v):
            raise ValueError("Invalid phone number format. Must be E.164 format (e.g. +919876543210)")
        return v

class VerifyOTPRequest(BaseModel):
    phone: str = Field(..., description="Phone number with country code")
    otp_code: str = Field(..., description="6-digit verification code")

    @field_validator("otp_code")
    @classmethod
    def validate_otp(cls, v: str) -> str:
        if not v.isdigit() or len(v) != 6:
            raise ValueError("OTP code must be a 6-digit numeric string")
        return v

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class RefreshTokenRequest(BaseModel):
    refresh_token: str

"""
Custom exception classes for KrishiMitra
"""
from fastapi import Request
from fastapi.responses import JSONResponse
from typing import Optional


class KrishiMitraException(Exception):
    def __init__(
        self,
        status_code: int = 500,
        detail: str = "Internal server error",
        error_code: str = "INTERNAL_ERROR",
    ):
        self.status_code = status_code
        self.detail = detail
        self.error_code = error_code
        super().__init__(detail)


class AuthException(KrishiMitraException):
    def __init__(self, detail: str = "Authentication failed", error_code: str = "AUTH_FAILED"):
        super().__init__(status_code=401, detail=detail, error_code=error_code)


class OTPExpiredException(KrishiMitraException):
    def __init__(self):
        super().__init__(status_code=400, detail="OTP has expired. Please request a new one.", error_code="OTP_EXPIRED")


class OTPInvalidException(KrishiMitraException):
    def __init__(self):
        super().__init__(status_code=400, detail="Invalid OTP. Please check and try again.", error_code="OTP_INVALID")


class NotFoundError(KrishiMitraException):
    def __init__(self, resource: str = "Resource"):
        super().__init__(status_code=404, detail=f"{resource} not found", error_code="NOT_FOUND")


class PermissionDenied(KrishiMitraException):
    def __init__(self, detail: str = "You don't have permission to perform this action"):
        super().__init__(status_code=403, detail=detail, error_code="PERMISSION_DENIED")


class ValidationError(KrishiMitraException):
    def __init__(self, detail: str = "Validation failed"):
        super().__init__(status_code=422, detail=detail, error_code="VALIDATION_ERROR")


class RateLimitError(KrishiMitraException):
    def __init__(self):
        super().__init__(status_code=429, detail="Too many requests. Please slow down.", error_code="RATE_LIMIT_EXCEEDED")


class ExternalServiceError(KrishiMitraException):
    def __init__(self, service: str = "External service"):
        super().__init__(
            status_code=503,
            detail=f"{service} is temporarily unavailable. Please try again later.",
            error_code="EXTERNAL_SERVICE_ERROR"
        )

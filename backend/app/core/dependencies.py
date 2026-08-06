"""
Reusable FastAPI dependencies
"""
from typing import Optional, Annotated
from fastapi import Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.core.security import get_current_user


class Pagination:
    def __init__(
        self,
        skip: int = Query(0, ge=0, description="Number of records to skip"),
        limit: int = Query(20, ge=1, le=100, description="Maximum number of records"),
    ):
        self.skip = skip
        self.limit = limit


async def get_current_active_user(
    current_user=Depends(get_current_user),
):
    """Get current authenticated and active user."""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Please contact support.",
        )
    return current_user


async def require_admin_user(
    current_user=Depends(get_current_active_user),
):
    """Require the current user to be an admin."""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required for this operation.",
        )
    return current_user


async def require_verified_user(
    current_user=Depends(get_current_active_user),
):
    """Require phone-verified user."""
    if not current_user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify your phone number first.",
        )
    return current_user


# Type aliases for cleaner router signatures
DBSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[object, Depends(get_current_active_user)]
AdminUser = Annotated[object, Depends(require_admin_user)]
PaginationParams = Annotated[Pagination, Depends(Pagination)]

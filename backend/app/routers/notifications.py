"""
Notifications API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, update, delete
from typing import Optional, List
import uuid

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.notification import Notification
from app.schemas.notification import NotificationResponse, NotificationMarkRead

router = APIRouter()

@router.get("", response_model=List[NotificationResponse])
async def list_notifications(current_user: CurrentUser, db: DBSession):
    """
    List weather alerts, price updates, calendar reminders, and system broadcasts.
    """
    # Fetch notifications belonging to current user OR system-wide broadcasts (user_id is NULL)
    stmt = select(Notification).where(
        or_(
            Notification.user_id == current_user.id,
            Notification.user_id == None
        )
    ).order_by(Notification.created_at.desc())
    
    res = await db.execute(stmt)
    return list(res.scalars().all())

@router.post("/mark-read", status_code=status.HTTP_200_OK)
async def mark_notifications_read(
    payload: NotificationMarkRead,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Mark list of notifications as read.
    """
    stmt = update(Notification).where(
        and_(
            Notification.id.in_(payload.notification_ids),
            or_(Notification.user_id == current_user.id, Notification.user_id == None)
        )
    ).values(is_read=True)
    
    result = await db.execute(stmt)
    await db.commit()
    
    return {"message": "Notifications marked as read", "count": result.rowcount}

@router.delete("/{notification_id}", status_code=status.HTTP_200_OK)
async def delete_notification(
    notification_id: uuid.UUID,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Remove/dismiss a notification.
    """
    stmt = delete(Notification).where(
        and_(
            Notification.id == notification_id,
            or_(Notification.user_id == current_user.id, Notification.user_id == None)
        )
    )
    result = await db.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
        
    await db.commit()
    return {"message": "Notification deleted successfully"}

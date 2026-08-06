"""
Notification Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid

from app.models.notification import NotificationTypeEnum

class NotificationResponse(BaseModel):
    id: uuid.UUID
    user_id: Optional[uuid.UUID] = None
    title: str
    body: str
    notification_type: NotificationTypeEnum
    is_read: bool
    data: Optional[Dict[str, Any]] = None
    icon: Optional[str] = None
    action_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationMarkRead(BaseModel):
    notification_ids: List[uuid.UUID] = Field(..., description="List of notification IDs to mark as read")

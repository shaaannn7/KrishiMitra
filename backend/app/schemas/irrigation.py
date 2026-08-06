"""
Irrigation Management Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date
import uuid

class IrrigationScheduleCreate(BaseModel):
    crop_name: str = Field(..., min_length=2, max_length=100)
    scheduled_time: datetime
    water_amount_liters: float = Field(..., gt=0.0)
    method: Optional[str] = None  # drip, sprinkler, flood, etc.
    notes: Optional[str] = None

class IrrigationScheduleUpdate(BaseModel):
    crop_name: Optional[str] = None
    scheduled_time: Optional[datetime] = None
    water_amount_liters: Optional[float] = Field(None, gt=0.0)
    method: Optional[str] = None
    notes: Optional[str] = None
    is_completed: Optional[bool] = None

class IrrigationScheduleResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    crop_name: str
    scheduled_time: datetime
    water_amount_liters: float
    method: Optional[str] = None
    notes: Optional[str] = None
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class IrrigationRecommendationResponse(BaseModel):
    crop_name: str
    recommended_frequency_days: int
    recommended_water_amount_liters_per_acre: float
    next_irrigation_date: date
    reasoning: str

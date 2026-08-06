"""
Mandi-related Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime, date
import uuid

class MandiPriceResponse(BaseModel):
    id: uuid.UUID
    crop_name: str
    mandi_name: str
    district: str
    state: str
    min_price: float
    max_price: float
    modal_price: float
    date: date
    unit: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True

class MandiSearchRequest(BaseModel):
    crop_name: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    mandi_name: Optional[str] = None
    date: Optional[date] = None

class MandiPricePoint(BaseModel):
    date: date
    modal_price: float
    min_price: float
    max_price: float

class MandiPriceTrend(BaseModel):
    crop_name: str
    state: str
    district: Optional[str] = None
    mandi_name: Optional[str] = None
    trend_data: List[MandiPricePoint]
    avg_price: float
    min_price: float
    max_price: float
    percentage_change: float = Field(..., description="Percentage change in price over the time period")

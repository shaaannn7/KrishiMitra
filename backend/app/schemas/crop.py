"""
Crop-related Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, date
import uuid

from app.models.crop import SeasonEnum, CalendarEventTypeEnum
from app.models.user import SoilTypeEnum

class CropResponse(BaseModel):
    id: uuid.UUID
    name: str
    hindi_name: Optional[str] = None
    local_names: Optional[Dict[str, str]] = None
    season: SeasonEnum
    soil_types: Optional[List[SoilTypeEnum]] = None
    min_rainfall_mm: Optional[float] = None
    max_rainfall_mm: Optional[float] = None
    min_temp_celsius: Optional[float] = None
    max_temp_celsius: Optional[float] = None
    growing_period_days: Optional[int] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    avg_yield_quintals_per_acre: Optional[float] = None
    avg_market_price_per_quintal: Optional[float] = None
    avg_input_cost_per_acre: Optional[float] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class CropRecommendationRequest(BaseModel):
    soil_type: SoilTypeEnum = Field(..., description="Soil type of the farm")
    state: str = Field(..., description="State where farm is located")
    district: str = Field(..., description="District where farm is located")
    season: SeasonEnum = Field(..., description="Current farming season")
    water_availability: Optional[str] = Field("medium", description="water availability level: low, medium, high")
    farm_size_acres: Optional[float] = Field(None, ge=0.0)

class RecommendedCropDetail(BaseModel):
    name: str
    hindi_name: Optional[str] = None
    score: float = Field(..., description="Match percentage / viability score, from 0 to 100")
    risk_level: str = Field(..., description="Risk associated: low, medium, high")
    reasoning: str = Field(..., description="AI reasoning for this crop recommendation")
    avg_duration_days: int
    estimated_yield_per_acre: float
    estimated_revenue_per_acre: float

class CropRecommendationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    soil_type: str
    region: Optional[str] = None
    state: Optional[str] = None
    season: str
    water_availability_mm_per_day: Optional[float] = None
    farm_size_acres: Optional[float] = None
    recommended_crops: List[RecommendedCropDetail]
    ai_reasoning: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class CropCalendarCreate(BaseModel):
    crop_name: str = Field(..., min_length=2, max_length=100)
    event_type: CalendarEventTypeEnum
    scheduled_date: date
    notes: Optional[str] = None
    sms_reminder: bool = False
    field_area_acres: Optional[float] = Field(None, ge=0.0)

class CropCalendarUpdate(BaseModel):
    crop_name: Optional[str] = None
    event_type: Optional[CalendarEventTypeEnum] = None
    scheduled_date: Optional[date] = None
    notes: Optional[str] = None
    is_completed: Optional[bool] = None
    sms_reminder: Optional[bool] = None
    field_area_acres: Optional[float] = None

class CropCalendarResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    crop_name: str
    event_type: CalendarEventTypeEnum
    scheduled_date: date
    notes: Optional[str] = None
    is_completed: bool
    sms_reminder: bool
    reminder_sent: bool
    field_area_acres: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class DiseaseDetectionResponse(BaseModel):
    id: uuid.UUID
    user_id: Optional[uuid.UUID] = None
    image_url: str
    crop_name: Optional[str] = None
    disease_name: Optional[str] = None
    confidence_score: Optional[float] = None
    severity: Optional[str] = None
    treatment: Optional[str] = None
    prevention: Optional[str] = None
    ai_response: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True

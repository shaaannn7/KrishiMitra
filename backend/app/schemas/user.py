"""
User-related Pydantic Schemas
"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
import uuid

from app.models.user import LanguageEnum, SoilTypeEnum, IrrigationMethodEnum

class UserCreate(BaseModel):
    phone: str = Field(..., description="Phone number with country code")
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    language: Optional[LanguageEnum] = LanguageEnum.hi

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    village: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    farm_size_acres: Optional[float] = Field(None, ge=0.0)
    soil_type: Optional[SoilTypeEnum] = None
    irrigation_method: Optional[IrrigationMethodEnum] = None
    crops_grown: Optional[List[str]] = None
    language: Optional[LanguageEnum] = None
    bio: Optional[str] = None

class UserResponse(BaseModel):
    id: uuid.UUID
    phone: str
    email: Optional[str] = None
    name: Optional[str] = None
    village: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    farm_size_acres: Optional[float] = None
    soil_type: Optional[SoilTypeEnum] = None
    irrigation_method: Optional[IrrigationMethodEnum] = None
    crops_grown: Optional[List[str]] = None
    language: LanguageEnum
    is_verified: bool
    is_active: bool
    is_admin: bool
    profile_picture_url: Optional[str] = None
    bio: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserProfile(BaseModel):
    user: UserResponse
    # Could contain additional statistics or related profiles
    total_diary_entries: int = 0
    total_crops_tracked: int = 0

    class Config:
        from_attributes = True

class OnboardingRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    village: Optional[str] = None
    pincode: Optional[str] = None
    farm_size_acres: Optional[float] = Field(None, ge=0.0)
    soil_type: Optional[SoilTypeEnum] = None
    irrigation_method: Optional[IrrigationMethodEnum] = None
    crops_grown: Optional[List[str]] = Field(default_factory=list)
    language: LanguageEnum = LanguageEnum.hi

class FarmerStats(BaseModel):
    total_expenses: float = 0.0
    total_income: float = 0.0
    net_profit: float = 0.0
    completed_tasks: int = 0
    pending_tasks: int = 0
    document_count: int = 0
    diary_entries_count: int = 0

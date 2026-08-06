"""
Farm Diary Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime, date
import uuid

from app.models.farm_diary import ActivityTypeEnum, ExpenseCategoryEnum

class FarmDiaryCreate(BaseModel):
    date: date
    activity_type: ActivityTypeEnum
    description: Optional[str] = None
    expense_amount: Optional[float] = Field(None, ge=0.0)
    expense_category: Optional[ExpenseCategoryEnum] = None
    income_amount: Optional[float] = Field(None, ge=0.0)
    crop_name: Optional[str] = None
    field_area_acres: Optional[float] = Field(None, ge=0.0)
    quantity: Optional[float] = Field(None, ge=0.0)
    quantity_unit: Optional[str] = None
    weather_condition: Optional[str] = None
    notes: Optional[str] = None
    images: Optional[List[str]] = Field(default_factory=list)

class FarmDiaryUpdate(BaseModel):
    date: Optional[date] = None
    activity_type: Optional[ActivityTypeEnum] = None
    description: Optional[str] = None
    expense_amount: Optional[float] = Field(None, ge=0.0)
    expense_category: Optional[ExpenseCategoryEnum] = None
    income_amount: Optional[float] = Field(None, ge=0.0)
    crop_name: Optional[str] = None
    field_area_acres: Optional[float] = Field(None, ge=0.0)
    quantity: Optional[float] = Field(None, ge=0.0)
    quantity_unit: Optional[str] = None
    weather_condition: Optional[str] = None
    notes: Optional[str] = None
    images: Optional[List[str]] = None

class FarmDiaryResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    date: date
    activity_type: ActivityTypeEnum
    description: Optional[str] = None
    expense_amount: Optional[float] = None
    expense_category: Optional[ExpenseCategoryEnum] = None
    income_amount: Optional[float] = None
    crop_name: Optional[str] = None
    field_area_acres: Optional[float] = None
    quantity: Optional[float] = None
    quantity_unit: Optional[str] = None
    weather_condition: Optional[str] = None
    notes: Optional[str] = None
    images: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CropFinancialSummary(BaseModel):
    expense: float = 0.0
    income: float = 0.0
    net: float = 0.0

class FarmDiarySummary(BaseModel):
    total_expense: float = 0.0
    total_income: float = 0.0
    net_profit: float = 0.0
    crop_breakdown: Dict[str, CropFinancialSummary] = Field(default_factory=dict)
    category_breakdown: Dict[ExpenseCategoryEnum, float] = Field(default_factory=dict)
    recent_entries: List[FarmDiaryResponse] = Field(default_factory=list)

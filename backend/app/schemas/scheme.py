"""
Government Scheme Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

from app.models.scheme import SchemeCategoryEnum

class GovernmentSchemeResponse(BaseModel):
    id: uuid.UUID
    name: str
    hindi_name: Optional[str] = None
    description: str
    benefits: str
    application_process: Optional[str] = None
    eligibility_criteria: Dict[str, Any]
    required_documents: Optional[List[str]] = None
    official_url: Optional[str] = None
    category: SchemeCategoryEnum
    ministry: Optional[str] = None
    state: Optional[Optional[str]] = None  # Central if None
    benefit_amount: Optional[str] = None
    deadline: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SchemeEligibilityCheck(BaseModel):
    farm_size_acres: Optional[float] = None
    state: Optional[str] = None
    soil_type: Optional[str] = None
    annual_income: Optional[float] = None
    category: Optional[str] = None  # Social category (General, OBC, SC, ST)

class UserSchemeApplicationCreate(BaseModel):
    scheme_id: uuid.UUID
    status: str = "interested"  # interested, applied, approved, rejected
    notes: Optional[str] = None

class UserSchemeApplicationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    scheme_id: uuid.UUID
    status: str
    notes: Optional[str] = None
    applied_at: Optional[datetime] = None
    created_at: datetime
    scheme: Optional[GovernmentSchemeResponse] = None

    class Config:
        from_attributes = True

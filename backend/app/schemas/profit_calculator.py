"""
Profit Calculator Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import date

class ProfitCalculationRequest(BaseModel):
    crop_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    field_area_acres: Optional[float] = Field(None, ge=0.0)

class ProfitCalculationResponse(BaseModel):
    total_revenue: float = 0.0
    total_expense: float = 0.0
    net_profit: float = 0.0
    roi_percentage: float = 0.0
    income_entries_count: int = 0
    expense_entries_count: int = 0

class MonthlySummaryItem(BaseModel):
    month: str  # YYYY-MM format
    income: float = 0.0
    expense: float = 0.0
    profit: float = 0.0

class ProfitReportResponse(BaseModel):
    crop_name: Optional[str] = None
    field_area_acres: Optional[float] = None
    summary: ProfitCalculationResponse
    monthly_trends: List[MonthlySummaryItem] = Field(default_factory=list)

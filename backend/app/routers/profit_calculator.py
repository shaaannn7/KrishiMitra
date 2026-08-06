"""
Profit Calculator API Router
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, and_, func
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict, Any, Optional
from datetime import date, datetime
import uuid

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.farm_diary import FarmDiaryEntry
from app.schemas.profit_calculator import (
    ProfitCalculationRequest, ProfitCalculationResponse,
    MonthlySummaryItem, ProfitReportResponse
)

router = APIRouter()

def _calculate_roi(revenue: float, expense: float) -> float:
    """Helper to calculate Return on Investment percentage."""
    if expense <= 0:
        return 100.0 if revenue > 0 else 0.0
    return round(((revenue - expense) / expense) * 100, 2)

@router.post("/calculate", response_model=ProfitCalculationResponse)
async def calculate_profitability(
    payload: ProfitCalculationRequest,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Perform financial analysis on farm logs: compute cost/revenue aggregates, ROI, and entry tallies.
    """
    user_id = current_user.id
    
    # Base query for user's diary
    stmt = select(
        func.sum(FarmDiaryEntry.expense_amount),
        func.sum(FarmDiaryEntry.income_amount),
        func.count(FarmDiaryEntry.expense_amount),
        func.count(FarmDiaryEntry.income_amount)
    ).where(FarmDiaryEntry.user_id == user_id)
    
    filters = []
    if payload.crop_name:
        filters.append(FarmDiaryEntry.crop_name == payload.crop_name)
    if payload.start_date:
        filters.append(FarmDiaryEntry.date >= payload.start_date)
    if payload.end_date:
        filters.append(FarmDiaryEntry.date <= payload.end_date)
        
    if filters:
        stmt = stmt.where(and_(*filters))
        
    res = await db.execute(stmt)
    expense_sum, income_sum, exp_count, inc_count = res.first() or (0.0, 0.0, 0, 0)
    
    exp_val = float(expense_sum or 0.0)
    inc_val = float(income_sum or 0.0)
    net_val = inc_val - exp_val
    roi_val = _calculate_roi(inc_val, exp_val)
    
    return ProfitCalculationResponse(
        total_revenue=inc_val,
        total_expense=exp_val,
        net_profit=net_val,
        roi_percentage=roi_val,
        income_entries_count=inc_count or 0,
        expense_entries_count=exp_count or 0
    )

@router.get("/reports", response_model=ProfitReportResponse)
async def get_profit_report(
    current_user: CurrentUser,
    db: DBSession,
    crop_name: Optional[str] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None)
):
    """
    Retrieve full profitability reports for graphing, with monthly history breakdowns.
    """
    user_id = current_user.id
    
    # 1. Base Summary Calculation
    calc_req = ProfitCalculationRequest(
        crop_name=crop_name,
        start_date=start_date,
        end_date=end_date
    )
    summary = await calculate_profitability(calc_req, current_user, db)
    
    # 2. Monthly Trends Breakdown over past 12 months
    monthly_trends = []
    
    # Fetch monthly aggregates
    # We will fallback to generating simulated monthly items if database doesn't support date formats
    stmt = select(
        FarmDiaryEntry.date,
        func.sum(FarmDiaryEntry.expense_amount),
        func.sum(FarmDiaryEntry.income_amount)
    ).where(FarmDiaryEntry.user_id == user_id)
    
    if crop_name:
        stmt = stmt.where(FarmDiaryEntry.crop_name == crop_name)
        
    stmt = stmt.group_by(FarmDiaryEntry.date).order_by(FarmDiaryEntry.date.asc())
    res = await db.execute(stmt)
    records = res.all()
    
    # Group by YYYY-MM in memory
    monthly_groups = {}
    for r in records:
        d_val = r[0]
        exp = float(r[1] or 0.0)
        inc = float(r[2] or 0.0)
        month_str = d_val.strftime("%Y-%m")
        
        if month_str not in monthly_groups:
            monthly_groups[month_str] = {"expense": 0.0, "income": 0.0}
        monthly_groups[month_str]["expense"] += exp
        monthly_groups[month_str]["income"] += inc
        
    for month_str, vals in sorted(monthly_groups.items()):
        monthly_trends.append(
            MonthlySummaryItem(
                month=month_str,
                expense=vals["expense"],
                income=vals["income"],
                profit=vals["income"] - vals["expense"]
            )
        )
        
    # If no monthly records exist, generate one simple item showing the totals
    if not monthly_trends and (summary.total_revenue > 0 or summary.total_expense > 0):
        current_month = date.today().strftime("%Y-%m")
        monthly_trends.append(
            MonthlySummaryItem(
                month=current_month,
                expense=summary.total_expense,
                income=summary.total_revenue,
                profit=summary.net_profit
            )
        )
        
    return ProfitReportResponse(
        crop_name=crop_name,
        field_area_acres=current_user.farm_size_acres,
        summary=summary,
        monthly_trends=monthly_trends
    )

@router.get("/monthly-summary", response_model=List[MonthlySummaryItem])
async def get_monthly_financial_summary(current_user: CurrentUser, db: DBSession):
    """
    Get month-by-month financial summary over the last 12 months.
    """
    report = await get_profit_report(current_user, db)
    return report.monthly_trends


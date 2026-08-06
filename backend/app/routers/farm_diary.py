"""
Farm Diary API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, delete, func
from typing import Optional, List, Dict
from datetime import date, datetime
import uuid

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.farm_diary import FarmDiaryEntry, ActivityTypeEnum, ExpenseCategoryEnum
from app.schemas.farm_diary import (
    FarmDiaryCreate, FarmDiaryUpdate, FarmDiaryResponse, FarmDiarySummary, CropFinancialSummary
)

router = APIRouter()

@router.get("/", response_model=List[FarmDiaryResponse])
async def list_diary_entries(
    current_user: CurrentUser,
    db: DBSession,
    activity_type: Optional[ActivityTypeEnum] = Query(None),
    crop_name: Optional[str] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None)
):
    """
    List all farm diary entries for the authenticated farmer with optional filters.
    """
    stmt = select(FarmDiaryEntry).where(FarmDiaryEntry.user_id == current_user.id)
    filters = []
    
    if activity_type:
        filters.append(FarmDiaryEntry.activity_type == activity_type)
    if crop_name:
        filters.append(FarmDiaryEntry.crop_name.ilike(f"%{crop_name}%"))
    if start_date:
        filters.append(FarmDiaryEntry.date >= start_date)
    if end_date:
        filters.append(FarmDiaryEntry.date <= end_date)
        
    if filters:
        stmt = stmt.where(and_(*filters))
        
    stmt = stmt.order_by(FarmDiaryEntry.date.desc())
    result = await db.execute(stmt)
    return list(result.scalars().all())

@router.get("/summary", response_model=FarmDiarySummary)
async def get_diary_financial_summary(current_user: CurrentUser, db: DBSession):
    """
    Get full financial breakdown (aggregate cost vs revenue) from the diary entries.
    """
    user_id = current_user.id
    
    # 1. Total expenses & income
    totals_query = select(
        func.sum(FarmDiaryEntry.expense_amount),
        func.sum(FarmDiaryEntry.income_amount)
    ).where(FarmDiaryEntry.user_id == user_id)
    totals_res = await db.execute(totals_query)
    total_expense, total_income = totals_res.first() or (0.0, 0.0)
    
    total_exp_val = float(total_expense or 0.0)
    total_inc_val = float(total_income or 0.0)
    net_val = total_inc_val - total_exp_val
    
    # 2. Crop breakdown
    crop_query = select(
        FarmDiaryEntry.crop_name,
        func.sum(FarmDiaryEntry.expense_amount),
        func.sum(FarmDiaryEntry.income_amount)
    ).where(
        FarmDiaryEntry.user_id == user_id,
        FarmDiaryEntry.crop_name != None
    ).group_by(FarmDiaryEntry.crop_name)
    crop_res = await db.execute(crop_query)
    
    crop_breakdown = {}
    for r in crop_res.all():
        c_name = r[0]
        c_exp = float(r[1] or 0.0)
        c_inc = float(r[2] or 0.0)
        crop_breakdown[c_name] = CropFinancialSummary(
            expense=c_exp,
            income=c_inc,
            net=c_inc - c_exp
        )
        
    # 3. Category breakdown
    cat_query = select(
        FarmDiaryEntry.expense_category,
        func.sum(FarmDiaryEntry.expense_amount)
    ).where(
        and_(
            FarmDiaryEntry.user_id == user_id,
            FarmDiaryEntry.expense_category != None
        )
    ).group_by(FarmDiaryEntry.expense_category)
    cat_res = await db.execute(cat_query)
    
    category_breakdown = {}
    for r in cat_res.all():
        cat_enum = r[0]
        cat_exp = float(r[1] or 0.0)
        category_breakdown[cat_enum] = cat_exp
        
    # 4. Recent entries (last 5)
    recent_query = select(FarmDiaryEntry).where(
        FarmDiaryEntry.user_id == user_id
    ).order_by(FarmDiaryEntry.date.desc()).limit(5)
    recent_res = await db.execute(recent_query)
    recent_entries = list(recent_res.scalars().all())
    
    return FarmDiarySummary(
        total_expense=total_exp_val,
        total_income=total_inc_val,
        net_profit=net_val,
        crop_breakdown=crop_breakdown,
        category_breakdown=category_breakdown,
        recent_entries=recent_entries
    )

@router.get("/{entry_id}", response_model=FarmDiaryResponse)
async def get_diary_entry(entry_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Get detailed breakdown of a single diary event.
    """
    stmt = select(FarmDiaryEntry).where(
        and_(FarmDiaryEntry.id == entry_id, FarmDiaryEntry.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    entry = result.scalar_one_or_none()
    
    if not entry:
        raise HTTPException(status_code=404, detail="Farm diary entry not found")
    return entry

@router.post("/", response_model=FarmDiaryResponse, status_code=status.HTTP_201_CREATED)
async def create_diary_entry(payload: FarmDiaryCreate, current_user: CurrentUser, db: DBSession):
    """
    Create a new log entry for farming actions (labor cost, chemical spray, harvest sales).
    """
    entry = FarmDiaryEntry(
        id=uuid.uuid4(),
        user_id=current_user.id,
        date=payload.date,
        activity_type=payload.activity_type,
        description=payload.description,
        expense_amount=payload.expense_amount,
        expense_category=payload.expense_category,
        income_amount=payload.income_amount,
        crop_name=payload.crop_name,
        field_area_acres=payload.field_area_acres,
        quantity=payload.quantity,
        quantity_unit=payload.quantity_unit,
        weather_condition=payload.weather_condition,
        notes=payload.notes,
        images=payload.images
    )
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    return entry

@router.put("/{entry_id}", response_model=FarmDiaryResponse)
async def update_diary_entry(
    entry_id: uuid.UUID,
    payload: FarmDiaryUpdate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Modify an existing diary entry.
    """
    stmt = select(FarmDiaryEntry).where(
        and_(FarmDiaryEntry.id == entry_id, FarmDiaryEntry.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    entry = result.scalar_one_or_none()
    
    if not entry:
        raise HTTPException(status_code=404, detail="Farm diary entry not found")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, val in update_data.items():
        setattr(entry, key, val)
        
    await db.commit()
    await db.refresh(entry)
    return entry

@router.delete("/{entry_id}", status_code=status.HTTP_200_OK)
async def delete_diary_entry(entry_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Delete a diary entry.
    """
    stmt = delete(FarmDiaryEntry).where(
        and_(FarmDiaryEntry.id == entry_id, FarmDiaryEntry.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Farm diary entry not found")
    await db.commit()
    return {"message": "Farm diary entry deleted successfully"}

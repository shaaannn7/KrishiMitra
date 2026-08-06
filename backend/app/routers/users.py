"""
Users API Router
"""
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
import uuid
import os
import shutil

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.user import User
from app.models.farm_diary import FarmDiaryEntry
from app.models.crop import CropCalendarEvent
from app.models.notification import Document
from app.schemas.user import UserResponse, UserUpdate, OnboardingRequest, FarmerStats

router = APIRouter()

@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: CurrentUser):
    """
    Get the details of the currently logged-in user.
    """
    return current_user

@router.put("/me/profile", response_model=UserResponse)
async def update_profile(payload: UserUpdate, current_user: CurrentUser, db: DBSession):
    """
    Update details in the user profile.
    """
    # Fetch user from db to update
    stmt = select(User).where(User.id == current_user.id)
    result = await db.execute(stmt)
    user = result.scalar_one()

    # Update non-null fields
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(user, key, value)
        
    await db.commit()
    await db.refresh(user)
    return user

@router.post("/onboarding", response_model=UserResponse)
async def onboard_user(payload: OnboardingRequest, current_user: CurrentUser, db: DBSession):
    """
    Initialize farm details, location, and preferred language during initial onboarding.
    """
    stmt = select(User).where(User.id == current_user.id)
    result = await db.execute(stmt)
    user = result.scalar_one()
    
    # Update onboarding fields
    user.name = payload.name
    user.state = payload.state
    user.district = payload.district
    user.village = payload.village
    user.pincode = payload.pincode
    user.farm_size_acres = payload.farm_size_acres
    user.soil_type = payload.soil_type
    user.irrigation_method = payload.irrigation_method
    user.crops_grown = payload.crops_grown
    user.language = payload.language
    
    await db.commit()
    await db.refresh(user)
    return user

@router.get("/me/stats", response_model=FarmerStats)
async def get_farmer_stats(current_user: CurrentUser, db: DBSession):
    """
    Retrieve summarized analytics for the user: expenses, revenues, and task progress.
    """
    user_id = current_user.id
    
    # Expense/Income sums
    diary_query = select(
        func.sum(FarmDiaryEntry.expense_amount),
        func.sum(FarmDiaryEntry.income_amount),
        func.count(FarmDiaryEntry.id)
    ).where(FarmDiaryEntry.user_id == user_id)
    diary_res = await db.execute(diary_query)
    expense_sum, income_sum, diary_count = diary_res.first() or (0.0, 0.0, 0)
    
    expense_val = float(expense_sum or 0.0)
    income_val = float(income_sum or 0.0)
    net_profit = income_val - expense_val
    
    # Completed/Pending tasks
    completed_stmt = select(func.count(CropCalendarEvent.id)).where(
        CropCalendarEvent.user_id == user_id, 
        CropCalendarEvent.is_completed == True
    )
    completed_res = await db.execute(completed_stmt)
    completed_tasks = completed_res.scalar() or 0
    
    pending_stmt = select(func.count(CropCalendarEvent.id)).where(
        CropCalendarEvent.user_id == user_id, 
        CropCalendarEvent.is_completed == False
    )
    pending_res = await db.execute(pending_stmt)
    pending_tasks = pending_res.scalar() or 0
    
    # Documents count
    doc_stmt = select(func.count(Document.id)).where(Document.user_id == user_id)
    doc_res = await db.execute(doc_stmt)
    doc_count = doc_res.scalar() or 0
    
    return FarmerStats(
        total_expenses=expense_val,
        total_income=income_val,
        net_profit=net_profit,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        document_count=doc_count,
        diary_entries_count=diary_count or 0
    )

@router.post("/me/profile-picture", response_model=UserResponse)
async def upload_profile_picture(
    current_user: CurrentUser, 
    db: DBSession,
    file: UploadFile = File(...)
):
    """
    Upload and update user profile picture.
    """
    # Create directory if it doesn't exist
    upload_dir = Path(__file__).resolve().parent.parent / "static" / "profile_pics"
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate path with unique filename
    file_ext = os.path.splitext(file.filename)[1]
    filename = f"{current_user.id}{file_ext}"
    file_path = upload_dir / filename
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not save profile picture: {str(e)}"
        )
        
    # Update user record
    stmt = select(User).where(User.id == current_user.id)
    result = await db.execute(stmt)
    user = result.scalar_one()
    
    # Set profile picture URL path
    user.profile_picture_url = f"/static/profile_pics/{filename}"
    await db.commit()
    await db.refresh(user)
    
    return user

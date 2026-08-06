"""
Irrigation Management API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, delete
from typing import Optional, List
import uuid
from datetime import datetime, date, timedelta

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.crop import CropCalendarEvent, CalendarEventTypeEnum
from app.schemas.irrigation import (
    IrrigationScheduleCreate, IrrigationScheduleUpdate,
    IrrigationScheduleResponse, IrrigationRecommendationResponse
)
from app.services import weather_service

router = APIRouter()

@router.get("/schedule", response_model=List[IrrigationScheduleResponse])
async def list_irrigation_schedules(current_user: CurrentUser, db: DBSession):
    """
    List all active irrigation schedules.
    """
    stmt = select(CropCalendarEvent).where(
        and_(
            CropCalendarEvent.user_id == current_user.id,
            CropCalendarEvent.event_type == CalendarEventTypeEnum.irrigation
        )
    ).order_by(CropCalendarEvent.scheduled_date.asc())
    
    res = await db.execute(stmt)
    db_events = res.scalars().all()
    
    # Map to schema response
    out = []
    for event in db_events:
        # Scheduled date represents date, map scheduled time to date + 9am default time
        scheduled_time = datetime.combine(event.scheduled_date, datetime.min.time()) + timedelta(hours=9)
        # Parse notes to extract water amount if saved
        water_amount = 5000.0 # Default
        method = "drip"
        if event.notes:
            if "liters" in event.notes.lower():
                try:
                    parts = event.notes.split(":")
                    water_amount = float(parts[1].split()[0])
                except Exception:
                    pass
            if "method" in event.notes.lower():
                try:
                    parts = event.notes.split("method:")
                    method = parts[1].strip()
                except Exception:
                    pass
                    
        out.append(
            IrrigationScheduleResponse(
                id=event.id,
                user_id=event.user_id,
                crop_name=event.crop_name,
                scheduled_time=scheduled_time,
                water_amount_liters=water_amount,
                method=method,
                notes=event.notes,
                is_completed=event.is_completed,
                created_at=event.created_at,
                updated_at=event.updated_at
            )
        )
    return out

@router.post("/schedule", response_model=IrrigationScheduleResponse, status_code=status.HTTP_201_CREATED)
async def create_irrigation_schedule(
    payload: IrrigationScheduleCreate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Add a new watering task. Saves to CropCalendarEvent with irrigation type.
    """
    # Pack water amount and method into notes to store in calendar table
    notes_formatted = f"water_liters: {payload.water_amount_liters} | method: {payload.method or 'drip'}"
    if payload.notes:
        notes_formatted += f" | notes: {payload.notes}"
        
    event = CropCalendarEvent(
        id=uuid.uuid4(),
        user_id=current_user.id,
        crop_name=payload.crop_name,
        event_type=CalendarEventTypeEnum.irrigation,
        scheduled_date=payload.scheduled_time.date(),
        notes=notes_formatted,
        is_completed=False,
        sms_reminder=True
    )
    
    db.add(event)
    await db.commit()
    await db.refresh(event)
    
    return IrrigationScheduleResponse(
        id=event.id,
        user_id=event.user_id,
        crop_name=event.crop_name,
        scheduled_time=payload.scheduled_time,
        water_amount_liters=payload.water_amount_liters,
        method=payload.method,
        notes=payload.notes,
        is_completed=event.is_completed,
        created_at=event.created_at,
        updated_at=event.updated_at
    )

@router.put("/schedule/{schedule_id}", response_model=IrrigationScheduleResponse)
async def update_irrigation_schedule(
    schedule_id: uuid.UUID,
    payload: IrrigationScheduleUpdate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Update details of a watering schedule.
    """
    stmt = select(CropCalendarEvent).where(
        and_(
            CropCalendarEvent.id == schedule_id,
            CropCalendarEvent.user_id == current_user.id,
            CropCalendarEvent.event_type == CalendarEventTypeEnum.irrigation
        )
    )
    res = await db.execute(stmt)
    event = res.scalar_one_or_none()
    
    if not event:
        raise HTTPException(status_code=404, detail="Irrigation schedule event not found")
        
    # Update complete status
    if payload.is_completed is not None:
        event.is_completed = payload.is_completed
    if payload.scheduled_time is not None:
        event.scheduled_date = payload.scheduled_time.date()
        
    # Re-pack notes if water_amount or method changes
    water_amount = payload.water_amount_liters or 5000.0
    method = payload.method or "drip"
    notes = payload.notes or ""
    
    notes_formatted = f"water_liters: {water_amount} | method: {method}"
    if notes:
        notes_formatted += f" | notes: {notes}"
        
    event.notes = notes_formatted
    
    await db.commit()
    await db.refresh(event)
    
    scheduled_time = payload.scheduled_time or datetime.combine(event.scheduled_date, datetime.min.time()) + timedelta(hours=9)
    
    return IrrigationScheduleResponse(
        id=event.id,
        user_id=event.user_id,
        crop_name=event.crop_name,
        scheduled_time=scheduled_time,
        water_amount_liters=water_amount,
        method=method,
        notes=notes,
        is_completed=event.is_completed,
        created_at=event.created_at,
        updated_at=event.updated_at
    )

@router.delete("/schedule/{schedule_id}", status_code=status.HTTP_200_OK)
async def delete_irrigation_schedule(
    schedule_id: uuid.UUID,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Cancel an irrigation schedule.
    """
    stmt = delete(CropCalendarEvent).where(
        and_(
            CropCalendarEvent.id == schedule_id,
            CropCalendarEvent.user_id == current_user.id,
            CropCalendarEvent.event_type == CalendarEventTypeEnum.irrigation
        )
    )
    res = await db.execute(stmt)
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Irrigation schedule event not found")
    await db.commit()
    return {"message": "Irrigation schedule deleted successfully"}

@router.get("/recommendations", response_model=List[IrrigationRecommendationResponse])
async def get_irrigation_recommendations(current_user: CurrentUser, db: DBSession):
    """
    Analyze local weather forecast and crop species to output smart water requirements.
    """
    crops = current_user.crops_grown or ["Tomato", "Wheat"]
    
    # 1. Fetch current weather forecast to inspect rain probability
    # Default coordinates (Nagpur) if not set
    lat = 21.1458
    lon = 79.0882
    
    rain_expected = False
    try:
        forecast = await weather_service.fetch_forecast(lat, lon)
        # Check if rain is forecasted in the next 5 days
        for item in forecast.get("list", []):
            for w in item.get("weather", []):
                if "rain" in w.get("main", "").lower():
                    rain_expected = True
                    break
    except Exception:
        pass
        
    out = []
    for crop in crops:
        crop_clean = crop.strip().capitalize()
        
        # Base requirements by crop type
        if crop_clean == "Rice" or crop_clean == "Paddy":
            freq = 2
            water = 12000.0
            base_reason = "Rice requires standing water; recommended watering interval is every 2 days."
        elif crop_clean == "Tomato":
            freq = 4
            water = 6000.0
            base_reason = "Tomatoes need moderate, consistent moisture to prevent blossom end rot."
        else: # Wheat/default
            freq = 7
            water = 8000.0
            base_reason = "Wheat requires watering at specific crown root initiation stages, typically weekly."
            
        # Adjust frequency and amount if rain is expected
        if rain_expected:
            freq += 2 # Delay watering
            water *= 0.8 # Decrease quantity
            reasoning = f"🌧️ Rainfall is forecasted in your area soon! {base_reason} Watering schedule postponed by 2 days and amount reduced by 20% to avoid waterlogging."
        else:
            reasoning = f"☀️ Sunny/dry conditions expected. {base_reason} Apply recommended quantities directly to the roots."
            
        out.append(
            IrrigationRecommendationResponse(
                crop_name=crop,
                recommended_frequency_days=freq,
                recommended_water_amount_liters_per_acre=round(water, 1),
                next_irrigation_date=date.today() + timedelta(days=1),
                reasoning=reasoning
            )
        )
        
    return out

@router.post("/reminders/{schedule_id}")
async def toggle_irrigation_reminders(
    schedule_id: uuid.UUID,
    enable: bool,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Toggle SMS reminder preferences for a specific irrigation event.
    """
    stmt = select(CropCalendarEvent).where(
        and_(
            CropCalendarEvent.id == schedule_id,
            CropCalendarEvent.user_id == current_user.id,
            CropCalendarEvent.event_type == CalendarEventTypeEnum.irrigation
        )
    )
    res = await db.execute(stmt)
    event = res.scalar_one_or_none()
    
    if not event:
        raise HTTPException(status_code=404, detail="Irrigation schedule event not found")
        
    event.sms_reminder = enable
    await db.commit()
    
    status_str = "enabled" if enable else "disabled"
    return {"message": f"SMS reminder successfully {status_str} for schedule event {schedule_id}"}

"""
Crops, Calendar, and Disease Detection API Router
"""
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, delete
from typing import Optional, List
import uuid
import os
import shutil
from datetime import datetime, date

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.crop import Crop, CropRecommendation, CropCalendarEvent, CropDiseaseDetection
from app.schemas.crop import (
    CropResponse, CropRecommendationRequest, CropRecommendationResponse,
    CropCalendarCreate, CropCalendarUpdate, CropCalendarResponse, DiseaseDetectionResponse
)
from app.services import ai_service

router = APIRouter()

# --- CROP DIRECTORY ---

@router.get("/list", response_model=List[CropResponse])
async def list_crops(db: DBSession, season: Optional[str] = Query(None)):
    """
    List all active crops in the system, with optional season filter.
    """
    stmt = select(Crop).where(Crop.is_active == True)
    if season:
        stmt = stmt.where(Crop.season == season)
    result = await db.execute(stmt)
    return list(result.scalars().all())

# --- AI CROP RECOMMENDATION ---

@router.post("/recommend", response_model=CropRecommendationResponse)
async def get_crop_recommendations(
    payload: CropRecommendationRequest,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Get customized AI crop recommendation matching the soil type, water level, state and season.
    """
    rec_data = await ai_service.recommend_crops_ai(
        soil_type=payload.soil_type.value,
        state=payload.state,
        district=payload.district,
        season=payload.season.value,
        water_availability=payload.water_availability or "medium",
        farm_size_acres=payload.farm_size_acres
    )
    
    # Save the recommendation history point
    recommendation = CropRecommendation(
        id=uuid.uuid4(),
        user_id=current_user.id,
        soil_type=payload.soil_type.value,
        region=payload.district,
        state=payload.state,
        season=payload.season.value,
        water_availability_mm_per_day=0.0, # default placeholder or mapped
        farm_size_acres=payload.farm_size_acres,
        recommended_crops=rec_data["recommended_crops"],
        ai_reasoning=rec_data["ai_reasoning"]
    )
    
    db.add(recommendation)
    await db.commit()
    await db.refresh(recommendation)
    
    return recommendation

# --- AI DISEASE DETECTION ---

@router.post("/detect-disease", response_model=DiseaseDetectionResponse)
async def detect_crop_disease(
    current_user: CurrentUser,
    db: DBSession,
    crop_name: Optional[str] = Query(None),
    file: UploadFile = File(...)
):
    """
    Upload a leaf or plant photo to diagnose crop diseases and fetch recommended treatment protocols.
    """
    # Create directory if not exists
    upload_dir = Path(__file__).resolve().parent.parent / "static" / "disease_scans"
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{file_ext}"
    file_path = upload_dir / filename
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save scan file: {str(e)}")
        
    image_url = f"/static/disease_scans/{filename}"
    
    # Diagnose via AI Vision
    diagnosis = await ai_service.detect_disease_gpt4_vision(image_url, crop_name)
    
    # Save disease detection event
    detection = CropDiseaseDetection(
        id=uuid.uuid4(),
        user_id=current_user.id,
        image_url=image_url,
        crop_name=diagnosis.get("crop_name", crop_name),
        disease_name=diagnosis.get("disease_name"),
        confidence_score=diagnosis.get("confidence_score"),
        severity=diagnosis.get("severity"),
        treatment=diagnosis.get("treatment"),
        prevention=diagnosis.get("prevention"),
        ai_response=diagnosis
    )
    
    db.add(detection)
    await db.commit()
    await db.refresh(detection)
    
    return detection

@router.get("/disease-detections", response_model=List[DiseaseDetectionResponse])
async def list_disease_detections(
    current_user: CurrentUser,
    db: DBSession
):
    """
    List historical disease detection events for the authenticated farmer.
    """
    stmt = select(CropDiseaseDetection).where(
        CropDiseaseDetection.user_id == current_user.id
    ).order_by(CropDiseaseDetection.created_at.desc())
    
    res = await db.execute(stmt)
    return list(res.scalars().all())

# --- CROP CALENDAR EVENTS CRUD ---

@router.get("/calendar", response_model=List[CropCalendarResponse])
async def list_calendar_events(
    current_user: CurrentUser,
    db: DBSession,
    crop_name: Optional[str] = Query(None),
    is_completed: Optional[bool] = Query(None)
):
    """
    List crop calendar schedules for the authenticated farmer.
    """
    stmt = select(CropCalendarEvent).where(CropCalendarEvent.user_id == current_user.id)
    filters = []
    if crop_name:
        filters.append(CropCalendarEvent.crop_name.ilike(f"%{crop_name}%"))
    if is_completed is not None:
        filters.append(CropCalendarEvent.is_completed == is_completed)
        
    if filters:
        stmt = stmt.where(and_(*filters))
        
    stmt = stmt.order_by(CropCalendarEvent.scheduled_date.asc())
    result = await db.execute(stmt)
    return list(result.scalars().all())

@router.post("/calendar", response_model=CropCalendarResponse, status_code=status.HTTP_201_CREATED)
async def create_calendar_event(
    payload: CropCalendarCreate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Add a new task (sowing, watering, fertilizing) in the farmer's crop calendar.
    """
    event = CropCalendarEvent(
        id=uuid.uuid4(),
        user_id=current_user.id,
        crop_name=payload.crop_name,
        event_type=payload.event_type,
        scheduled_date=payload.scheduled_date,
        notes=payload.notes,
        sms_reminder=payload.sms_reminder,
        field_area_acres=payload.field_area_acres
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return event

@router.put("/calendar/{event_id}", response_model=CropCalendarResponse)
async def update_calendar_event(
    event_id: uuid.UUID,
    payload: CropCalendarUpdate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Modify an existing calendar task.
    """
    stmt = select(CropCalendarEvent).where(
        and_(CropCalendarEvent.id == event_id, CropCalendarEvent.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    event = result.scalar_one_or_none()
    
    if not event:
        raise HTTPException(status_code=404, detail="Calendar event not found")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, val in update_data.items():
        setattr(event, key, val)
        
    await db.commit()
    await db.refresh(event)
    return event

@router.delete("/calendar/{event_id}", status_code=status.HTTP_200_OK)
async def delete_calendar_event(
    event_id: uuid.UUID,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Remove an event from the crop calendar.
    """
    stmt = delete(CropCalendarEvent).where(
        and_(CropCalendarEvent.id == event_id, CropCalendarEvent.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Calendar event not found")
    await db.commit()
    return {"message": "Calendar event deleted successfully"}

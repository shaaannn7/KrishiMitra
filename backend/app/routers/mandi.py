"""
Mandi Prices API Router
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import Optional, List
from datetime import date, datetime

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.mandi import MandiPrice
from app.schemas.mandi import MandiPriceResponse, MandiPriceTrend
from app.services import mandi_service

router = APIRouter()

@router.get("/prices", response_model=List[MandiPriceResponse])
async def get_prices(
    db: DBSession,
    crop_name: Optional[str] = Query(None, description="Filter by crop name"),
    state: Optional[str] = Query(None, description="Filter by state"),
    district: Optional[str] = Query(None, description="Filter by district"),
    date_val: Optional[date] = Query(None, description="Filter by specific date")
):
    """
    Query mandi crop prices with filters for state, district, crop name, and date.
    """
    prices = await mandi_service.get_mandi_prices(
        db=db,
        crop_name=crop_name,
        state=state,
        district=district,
        date_val=date_val
    )
    return prices

@router.get("/crops", response_model=List[str])
async def get_available_crops(db: DBSession):
    """
    Get a list of all unique crops that have price entries.
    """
    await mandi_service.seed_mock_mandi_prices_if_empty(db)
    stmt = select(MandiPrice.crop_name).distinct().order_by(MandiPrice.crop_name)
    res = await db.execute(stmt)
    return [r for r in res.scalars().all()]

@router.get("/states", response_model=List[str])
async def get_available_states(db: DBSession):
    """
    Get a list of all unique states that have mandi entries.
    """
    await mandi_service.seed_mock_mandi_prices_if_empty(db)
    stmt = select(MandiPrice.state).distinct().order_by(MandiPrice.state)
    res = await db.execute(stmt)
    return [r for r in res.scalars().all()]

@router.get("/nearby", response_model=List[MandiPriceResponse])
async def get_nearby_prices(
    current_user: CurrentUser,
    db: DBSession,
    lat: Optional[float] = Query(None),
    lon: Optional[float] = Query(None)
):
    """
    Retrieve mandi prices for mandis in the user's district or state.
    """
    district = current_user.district
    state = current_user.state
    
    if not district and not state:
        # Fallback to Delhi prices if no location specified in profile
        state = "Delhi"
        
    prices = await mandi_service.get_mandi_prices(
        db=db,
        state=state,
        district=district
    )
    
    # If no district matches, fall back to state-level prices
    if not prices and district:
        prices = await mandi_service.get_mandi_prices(
            db=db,
            state=state
        )
        
    return prices

@router.get("/history/{crop_name}", response_model=MandiPriceTrend)
async def get_mandi_price_history(
    crop_name: str,
    state: str,
    db: DBSession,
    district: Optional[str] = Query(None),
    mandi_name: Optional[str] = Query(None),
    days: int = Query(30, ge=7, le=180)
):
    """
    Get historical prices for graphing trends for a crop over 7 to 180 days.
    """
    history_data = await mandi_service.get_crop_history(
        db=db,
        crop_name=crop_name,
        state=state,
        district=district,
        mandi_name=mandi_name,
        days=days
    )
    return history_data

@router.get("/favorites", response_model=List[MandiPriceResponse])
async def get_favorite_mandi_prices(current_user: CurrentUser, db: DBSession):
    """
    Get mandi prices for the crops configured in the farmer's crops_grown list.
    """
    crops = current_user.crops_grown or []
    if not crops:
        # Return empty list or defaults
        return []
        
    out = []
    # Fetch latest price for each crop in the user's crops list
    for crop in crops:
        prices = await mandi_service.get_mandi_prices(db=db, crop_name=crop, state=current_user.state)
        if prices:
            out.append(prices[0]) # Add the highest modal price or latest
            
    return out

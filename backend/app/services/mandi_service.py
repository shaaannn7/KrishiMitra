"""
Mandi Service - Fetch, Search, and Graph Crop Market Rates
"""
import uuid
import random
from datetime import datetime, date, timedelta
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from loguru import logger

from app.models.mandi import MandiPrice

# Common crops and average prices per quintal for mock data seeding
MOCK_CROPS_PRICES = {
    "Wheat": {"min": 2100, "max": 2500, "modal": 2300, "unit": "Quintal"},
    "Paddy (Dhan)": {"min": 2000, "max": 2400, "modal": 2183, "unit": "Quintal"},
    "Tomato": {"min": 1200, "max": 3000, "modal": 2000, "unit": "Quintal"},
    "Onion": {"min": 1500, "max": 2500, "modal": 1900, "unit": "Quintal"},
    "Cotton": {"min": 6500, "max": 8000, "modal": 7200, "unit": "Quintal"},
    "Potato": {"min": 800, "max": 1500, "modal": 1200, "unit": "Quintal"},
    "Mustard": {"min": 5000, "max": 6200, "modal": 5650, "unit": "Quintal"}
}

MOCK_MANDIS = [
    {"mandi_name": "Azadpur", "district": "North Delhi", "state": "Delhi", "lat": 28.7161, "lon": 77.1706},
    {"mandi_name": "Gondal", "district": "Rajkot", "state": "Gujarat", "lat": 21.9625, "lon": 70.7925},
    {"mandi_name": "Indore", "district": "Indore", "state": "Madhya Pradesh", "lat": 22.7196, "lon": 75.8577},
    {"mandi_name": "Pune", "district": "Pune", "state": "Maharashtra", "lat": 18.5204, "lon": 73.8567},
    {"mandi_name": "Khanna", "district": "Ludhiana", "state": "Punjab", "lat": 30.7072, "lon": 76.2163},
    {"mandi_name": "Karnal", "district": "Karnal", "state": "Haryana", "lat": 29.6857, "lon": 76.9905},
    {"mandi_name": "Jaipur (Muhana)", "district": "Jaipur", "state": "Rajasthan", "lat": 26.8000, "lon": 75.8000}
]

async def seed_mock_mandi_prices_if_empty(db: AsyncSession) -> None:
    """Helper to populate the database with mandi prices if empty."""
    try:
        check_stmt = select(func.count()).select_from(MandiPrice)
        res = await db.execute(check_stmt)
        count = res.scalar()
        
        if count and count > 0:
            return

        logger.info("Seeding mock mandi price records to database...")
        today = date.today()
        
        # Seed last 15 days of price points for trending graphs
        new_records = []
        for i in range(15):
            target_date = today - timedelta(days=i)
            # Make sure we don't duplicate primary key IDs if regenerated
            for crop, price_info in MOCK_CROPS_PRICES.items():
                for mandi in MOCK_MANDIS:
                    # Randomize prices slightly per date and mandi
                    day_variance = random.uniform(-0.08, 0.08)
                    mandi_variance = random.uniform(-0.05, 0.05)
                    total_var = 1.0 + day_variance + mandi_variance
                    
                    min_p = round(price_info["min"] * total_var, 0)
                    max_p = round(price_info["max"] * total_var, 0)
                    modal_p = round(price_info["modal"] * total_var, 0)
                    
                    new_records.append(
                        MandiPrice(
                            id=uuid.uuid4(),
                            crop_name=crop,
                            mandi_name=mandi["mandi_name"],
                            district=mandi["district"],
                            state=mandi["state"],
                            min_price=min_p,
                            max_price=max_p,
                            modal_price=modal_p,
                            date=target_date,
                            unit=price_info["unit"],
                            latitude=mandi["lat"],
                            longitude=mandi["lon"]
                        )
                    )
        
        db.add_all(new_records)
        await db.commit()
        logger.info(f"Successfully seeded {len(new_records)} mandi price records.")
    except Exception as e:
        logger.error(f"Error seeding mock mandi prices: {e}")
        await db.rollback()

async def get_mandi_prices(
    db: AsyncSession,
    crop_name: Optional[str] = None,
    state: Optional[str] = None,
    district: Optional[str] = None,
    date_val: Optional[date] = None,
) -> List[MandiPrice]:
    """Fetch Mandi price reports based on query criteria."""
    # Seed data first if database is empty
    await seed_mock_mandi_prices_if_empty(db)
    
    query = select(MandiPrice)
    filters = []
    
    if crop_name:
        filters.append(MandiPrice.crop_name.ilike(f"%{crop_name}%"))
    if state:
        filters.append(MandiPrice.state.ilike(f"%{state}%"))
    if district:
        filters.append(MandiPrice.district.ilike(f"%{district}%"))
    if date_val:
        filters.append(MandiPrice.date == date_val)
    else:
        # Default to latest date in db
        latest_query = select(func.max(MandiPrice.date))
        latest_res = await db.execute(latest_query)
        latest_date = latest_res.scalar()
        if latest_date:
            filters.append(MandiPrice.date == latest_date)
            
    if filters:
        query = query.where(and_(*filters))
        
    query = query.order_by(MandiPrice.modal_price.desc())
    result = await db.execute(query)
    return list(result.scalars().all())

async def get_crop_history(
    db: AsyncSession,
    crop_name: str,
    state: str,
    district: Optional[str] = None,
    mandi_name: Optional[str] = None,
    days: int = 30
) -> Dict[str, Any]:
    """Get historical prices for graphing trends."""
    await seed_mock_mandi_prices_if_empty(db)
    
    start_date = date.today() - timedelta(days=days)
    
    query = select(MandiPrice).where(
        and_(
            MandiPrice.crop_name == crop_name,
            MandiPrice.state == state,
            MandiPrice.date >= start_date
        )
    )
    
    if district:
        query = query.where(MandiPrice.district == district)
    if mandi_name:
        query = query.where(MandiPrice.mandi_name == mandi_name)
        
    query = query.order_by(MandiPrice.date.asc())
    result = await db.execute(query)
    records = result.scalars().all()
    
    # Process history points
    trend_points = []
    prices_list = []
    for r in records:
        trend_points.append({
            "date": r.date,
            "modal_price": r.modal_price,
            "min_price": r.min_price,
            "max_price": r.max_price
        })
        prices_list.append(r.modal_price)
        
    if not prices_list:
        return {
            "crop_name": crop_name,
            "state": state,
            "district": district,
            "mandi_name": mandi_name,
            "trend_data": [],
            "avg_price": 0.0,
            "min_price": 0.0,
            "max_price": 0.0,
            "percentage_change": 0.0
        }
        
    avg_price = sum(prices_list) / len(prices_list)
    min_price = min(prices_list)
    max_price = max(prices_list)
    
    # Calculate percentage change from start to end of period
    first_price = prices_list[0]
    last_price = prices_list[-1]
    pct_change = ((last_price - first_price) / first_price) * 100 if first_price > 0 else 0.0
    
    return {
        "crop_name": crop_name,
        "state": state,
        "district": district,
        "mandi_name": mandi_name,
        "trend_data": trend_points,
        "avg_price": round(avg_price, 2),
        "min_price": min_price,
        "max_price": max_price,
        "percentage_change": round(pct_change, 2)
    }

async def search_mandis(
    db: AsyncSession,
    query: str,
    state: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Search unique list of mandis based on name and state filter."""
    await seed_mock_mandi_prices_if_empty(db)
    
    stmt = select(
        MandiPrice.mandi_name, 
        MandiPrice.district, 
        MandiPrice.state,
        MandiPrice.latitude,
        MandiPrice.longitude
    ).distinct(MandiPrice.mandi_name, MandiPrice.state)
    
    filters = [MandiPrice.mandi_name.ilike(f"%{query}%")]
    if state:
        filters.append(MandiPrice.state == state)
        
    stmt = stmt.where(and_(*filters))
    result = await db.execute(stmt)
    
    out = []
    for r in result.all():
        out.append({
            "mandi_name": r[0],
            "district": r[1],
            "state": r[2],
            "latitude": r[3],
            "longitude": r[4]
        })
    return out

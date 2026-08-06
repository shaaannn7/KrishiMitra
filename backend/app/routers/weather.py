"""
Weather API Router - Supports Unified Weather Data & Coordinate Resolution
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from typing import Optional, Dict, Any, List
from datetime import datetime, timezone
from loguru import logger

from app.core.dependencies import CurrentUser
from app.services import weather_service

router = APIRouter()

# Coordinate mapping for Indian state capitals to allow smart fallbacks
STATE_COORDINATES: Dict[str, Dict[str, float]] = {
    "delhi": {"lat": 28.6139, "lon": 77.2090},
    "maharashtra": {"lat": 18.9220, "lon": 72.8347},  # Mumbai
    "uttar pradesh": {"lat": 26.8467, "lon": 80.9462},  # Lucknow
    "madhya pradesh": {"lat": 23.2599, "lon": 77.4126},  # Bhopal
    "punjab": {"lat": 30.7333, "lon": 76.7794},  # Chandigarh
    "haryana": {"lat": 30.7333, "lon": 76.7794},
    "rajasthan": {"lat": 26.9124, "lon": 75.7873},  # Jaipur
    "gujarat": {"lat": 23.2156, "lon": 72.6369},  # Gandhinagar
    "bihar": {"lat": 25.5941, "lon": 85.1376},  # Patna
    "karnataka": {"lat": 12.9716, "lon": 77.5946},  # Bengaluru
    "tamil nadu": {"lat": 13.0827, "lon": 80.2707},  # Chennai
    "telangana": {"lat": 17.3850, "lon": 78.4867},  # Hyderabad
    "andhra pradesh": {"lat": 16.5062, "lon": 80.6480},  # Vijayawada
    "west bengal": {"lat": 22.5726, "lon": 88.3639},  # Kolkata
}

def resolve_coordinates(lat: Optional[float], lon: Optional[float], user) -> Dict[str, float]:
    """Helper to resolve latitude and longitude from parameters or user profile state."""
    if lat is not None and lon is not None:
        return {"lat": lat, "lon": lon}
        
    if user and user.state:
        state_key = user.state.strip().lower()
        if state_key in STATE_COORDINATES:
            logger.info(f"Resolved coordinates using user state: {user.state}")
            return STATE_COORDINATES[state_key]
            
    # Default to center of India (Nagpur coordinates)
    logger.info("Using default center coordinates of India")
    return {"lat": 21.1458, "lon": 79.0882}

def resolve_location_coordinates(location: str) -> Dict[str, float]:
    """Resolves coordinates for a named location or city in India."""
    loc_key = location.strip().lower()
    
    # Check if a state matches in state capitals
    for key, coords in STATE_COORDINATES.items():
        if loc_key in key or key in loc_key:
            return coords
            
    # Lookup in major agricultural/urban cities list
    major_cities = {
        "pune": {"lat": 18.5204, "lon": 73.8567},
        "ludhiana": {"lat": 30.9010, "lon": 75.8573},
        "amritsar": {"lat": 31.6340, "lon": 74.8723},
        "bathinda": {"lat": 30.2110, "lon": 74.9455},
        "patiala": {"lat": 30.3398, "lon": 76.3869},
        "jalandhar": {"lat": 31.3260, "lon": 75.5762},
        "mumbai": {"lat": 19.0760, "lon": 72.8777},
        "lucknow": {"lat": 26.8467, "lon": 80.9462},
        "bhopal": {"lat": 23.2599, "lon": 77.4126},
        "chandigarh": {"lat": 30.7333, "lon": 76.7794},
        "jaipur": {"lat": 26.9124, "lon": 75.7873},
        "gandhinagar": {"lat": 23.2156, "lon": 72.6369},
        "patna": {"lat": 25.5941, "lon": 85.1376},
        "bengaluru": {"lat": 12.9716, "lon": 77.5946},
        "chennai": {"lat": 13.0827, "lon": 80.2707},
        "hyderabad": {"lat": 17.3850, "lon": 78.4867},
        "kolkata": {"lat": 22.5726, "lon": 88.3639},
    }
    
    if loc_key in major_cities:
        return major_cities[loc_key]
        
    for name, coords in major_cities.items():
        if loc_key in name or name in loc_key:
            return coords
            
    # Default fallback to center of India
    return {"lat": 21.1458, "lon": 79.0882}

def map_weather_icon(main_weather: str) -> str:
    """Maps OpenWeatherMap weather main condition to frontend icon keys."""
    w = main_weather.lower()
    if "rain" in w or "drizzle" in w or "thunderstorm" in w:
        return "rainy"
    elif "cloud" in w:
        return "cloudy"
    elif "clear" in w or "sun" in w:
        return "sunny"
    else:
        return "sunny"

async def get_unified_weather_data(lat: float, lon: float) -> Dict[str, Any]:
    """Combines current conditions, daily forecast and active alerts into a single response."""
    # 1. Fetch current weather
    current_raw = await weather_service.fetch_weather(lat, lon)
    
    # 2. Fetch forecast
    forecast_raw = await weather_service.fetch_forecast(lat, lon)
    
    # 3. Fetch alerts
    alerts_raw = await weather_service.fetch_alerts(lat, lon)
    
    # Map current weather
    weather_info = current_raw.get("weather", [{}])[0]
    main_info = current_raw.get("main", {})
    wind_info = current_raw.get("wind", {})
    location_name = current_raw.get("name", f"Farm Zone ({round(lat, 2)}, {round(lon, 2)})")
    
    # Map forecast (3-hour intervals) to daily forecast items
    forecast_list = []
    raw_list = forecast_raw.get("list", [])
    # Grab every 8th item (approximately 24 hours apart) to map 5 days
    for i in range(0, len(raw_list), 8):
        item = raw_list[i]
        item_main = item.get("main", {})
        item_weather = item.get("weather", [{}])[0]
        
        dt_txt = item.get("dt_txt", "")
        date_str = dt_txt.split(" ")[0] if dt_txt else datetime.fromtimestamp(item.get("dt"), tz=timezone.utc).strftime("%Y-%m-%d")
        
        forecast_list.append({
            "date": date_str,
            "temp": item_main.get("temp", 28.0),
            "tempMin": item_main.get("temp_min", 24.0),
            "tempMax": item_main.get("temp_max", 32.0),
            "description": item_weather.get("description", "clear sky"),
            "rainProbability": int(item.get("pop", 0) * 100),
            "icon": map_weather_icon(item_weather.get("main", "Clear"))
        })
        
    # Map alerts
    alerts_list = []
    for alert in alerts_raw:
        alerts_list.append({
            "event": alert.get("event", "Weather Alert"),
            "sender": alert.get("sender_name", "Indian Meteorological Department"),
            "description": alert.get("description", ""),
            "startTime": datetime.fromtimestamp(alert.get("start"), tz=timezone.utc).isoformat() if alert.get("start") else "",
            "endTime": datetime.fromtimestamp(alert.get("end"), tz=timezone.utc).isoformat() if alert.get("end") else "",
            "severity": "warning"
        })
        
    return {
        "location": location_name,
        "temp": main_info.get("temp", 28.0),
        "tempMin": main_info.get("temp_min", 24.0),
        "tempMax": main_info.get("temp_max", 32.0),
        "humidity": main_info.get("humidity", 60),
        "windSpeed": wind_info.get("speed", 5.0),
        "description": weather_info.get("description", "clear sky"),
        "icon": map_weather_icon(weather_info.get("main", "Clear")),
        "forecast": forecast_list,
        "alerts": alerts_list
    }


# --- API Routes ---

@router.get("")
async def get_weather(
    current_user: CurrentUser,
    lat: Optional[float] = Query(None, ge=-90, le=90),
    lon: Optional[float] = Query(None, ge=-180, le=180)
):
    """
    Get unified current, forecast and alert weather data based on coordinates.
    If coordinates are omitted, they resolve using the user's registered state.
    """
    coords = resolve_coordinates(lat, lon, current_user)
    return await get_unified_weather_data(coords["lat"], coords["lon"])

@router.get("/search")
async def search_weather_by_location(
    current_user: CurrentUser,
    location: str = Query(...)
):
    """
    Get unified current, forecast and alert weather data based on location search query.
    """
    coords = resolve_location_coordinates(location)
    return await get_unified_weather_data(coords["lat"], coords["lon"])

@router.get("/current")
async def get_current_weather(
    current_user: CurrentUser,
    lat: Optional[float] = Query(None, ge=-90, le=90),
    lon: Optional[float] = Query(None, ge=-180, le=180)
):
    """
    Get raw current weather conditions (Legacy/compatibility).
    """
    coords = resolve_coordinates(lat, lon, current_user)
    weather_data = await weather_service.fetch_weather(coords["lat"], coords["lon"])
    return weather_data

@router.get("/forecast")
async def get_weather_forecast(
    current_user: CurrentUser,
    lat: Optional[float] = Query(None, ge=-90, le=90),
    lon: Optional[float] = Query(None, ge=-180, le=180)
):
    """
    Get raw weather forecast (Legacy/compatibility).
    """
    coords = resolve_coordinates(lat, lon, current_user)
    forecast_data = await weather_service.fetch_forecast(coords["lat"], coords["lon"])
    return forecast_data

@router.get("/alerts")
async def get_weather_alerts(
    current_user: CurrentUser,
    lat: Optional[float] = Query(None, ge=-90, le=90),
    lon: Optional[float] = Query(None, ge=-180, le=180)
):
    """
    Get raw meteorological warning alerts (Legacy/compatibility).
    """
    coords = resolve_coordinates(lat, lon, current_user)
    alerts = await weather_service.fetch_alerts(coords["lat"], coords["lon"])
    return {"alerts": alerts}

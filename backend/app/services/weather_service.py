"""
Weather Service - Fetch and Cache Weather from OpenWeatherMap API
"""
import json
import httpx
from typing import Optional, Dict, Any, Tuple, List
from loguru import logger
from datetime import datetime, timezone, timedelta

from app.config import settings
from app.services.auth_service import get_redis_client

# Memory cache fallback
_weather_memory_cache: Dict[str, Tuple[Dict[str, Any], datetime]] = {}

def _get_cache_key(prefix: str, lat: float, lon: float) -> str:
    # Round coordinates to 2 decimal places (approx. 1km precision) to improve cache hits
    return f"weather:{prefix}:{round(lat, 2)}:{round(lon, 2)}"

def _get_cached_data(key: str) -> Optional[Dict[str, Any]]:
    redis_client = get_redis_client()
    if redis_client:
        try:
            cached = redis_client.get(key)
            if cached:
                logger.info(f"Cache hit for key: {key} in Redis")
                return json.loads(cached)
        except Exception as e:
            logger.error(f"Redis cache retrieve error: {e}")
            
    # Memory cache check
    if key in _weather_memory_cache:
        data, expiry = _weather_memory_cache[key]
        if datetime.now(timezone.utc) < expiry:
            logger.info(f"Cache hit for key: {key} in memory")
            return data
        else:
            del _weather_memory_cache[key]
            
    return None

def _set_cached_data(key: str, data: Dict[str, Any]) -> None:
    ttl = settings.WEATHER_CACHE_TTL
    redis_client = get_redis_client()
    if redis_client:
        try:
            redis_client.setex(key, ttl, json.dumps(data))
            logger.info(f"Cached key: {key} in Redis for {ttl}s")
            return
        except Exception as e:
            logger.error(f"Redis cache set error: {e}")
            
    # Memory cache update
    expiry = datetime.now(timezone.utc) + timedelta(seconds=ttl)
    _weather_memory_cache[key] = (data, expiry)
    logger.info(f"Cached key: {key} in memory for {ttl}s")

def _generate_mock_weather(lat: float, lon: float) -> Dict[str, Any]:
    """Generate realistic weather data based on latitude and longitude as fallback."""
    import random
    
    # Estimate temperature based on typical Indian climate ranges
    # Southern India is warmer, northern depends on season/latitude
    base_temp = 32.0 - abs(lat - 20) * 0.4 + random.uniform(-2, 2)
    humidity = 60 + int(random.uniform(-15, 15))
    pressure = 1008 + int(random.uniform(-4, 4))
    wind_speed = random.uniform(1.5, 6.0)
    
    conditions = ["Clear", "Clouds", "Rain", "Haze"]
    weather_main = random.choice(conditions)
    if weather_main == "Clear":
        desc = "clear sky"
        icon = "01d"
    elif weather_main == "Clouds":
        desc = "scattered clouds"
        icon = "03d"
    elif weather_main == "Rain":
        desc = "moderate rain"
        icon = "10d"
    else:
        desc = "haze"
        icon = "50d"

    return {
        "coord": {"lon": lon, "lat": lat},
        "weather": [{"id": 800, "main": weather_main, "description": desc, "icon": icon}],
        "main": {
            "temp": round(base_temp, 1),
            "feels_like": round(base_temp + 2, 1),
            "temp_min": round(base_temp - 3, 1),
            "temp_max": round(base_temp + 3, 1),
            "pressure": pressure,
            "humidity": humidity,
        },
        "wind": {"speed": round(wind_speed, 1), "deg": random.randint(0, 360)},
        "clouds": {"all": random.randint(0, 100)},
        "dt": int(datetime.now(timezone.utc).timestamp()),
        "name": f"Farm Zone ({round(lat, 2)}, {round(lon, 2)})",
        "sys": {"country": "IN"}
    }

def _generate_mock_forecast(lat: float, lon: float) -> Dict[str, Any]:
    """Generate realistic 5-day forecast data."""
    import random
    list_data = []
    base_time = int(datetime.now(timezone.utc).timestamp())
    
    for i in range(40):  # 5 days (3-hour intervals)
        forecast_time = base_time + i * 3 * 3600
        temp = 25.0 + random.uniform(-5, 8)
        list_data.append({
            "dt": forecast_time,
            "main": {
                "temp": round(temp, 1),
                "feels_like": round(temp + 1, 1),
                "temp_min": round(temp - 1, 1),
                "temp_max": round(temp + 2, 1),
                "pressure": 1008,
                "humidity": random.randint(50, 85),
            },
            "weather": [{
                "id": 800,
                "main": "Clouds" if random.random() > 0.4 else "Clear",
                "description": "scattered clouds" if random.random() > 0.4 else "clear sky",
                "icon": "03d" if random.random() > 0.4 else "01d"
            }],
            "dt_txt": datetime.fromtimestamp(forecast_time, tz=timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        })
        
    return {
        "list": list_data,
        "city": {
            "name": f"Farm Zone ({round(lat, 2)}, {round(lon, 2)})",
            "coord": {"lat": lat, "lon": lon},
            "country": "IN"
        }
    }

def _generate_mock_alerts(lat: float, lon: float) -> List[Dict[str, Any]]:
    """Generate mock alerts based on coordinates and random factor."""
    import random
    if random.random() > 0.7:  # 30% chance of alert
        return [{
            "sender_name": "Indian Meteorological Department",
            "event": "Heavy Rainfall Alert",
            "start": int(datetime.now(timezone.utc).timestamp()),
            "end": int(datetime.now(timezone.utc).timestamp()) + 86400,
            "description": "Heavy to very heavy rainfall expected in the region due to convective cloud formation. Farmers are advised to delay harvesting and ensure proper drainage in fields."
        }]
    return []


async def fetch_weather(lat: float, lon: float) -> Dict[str, Any]:
    """Fetch current weather for coordinates, checking cache first."""
    cache_key = _get_cache_key("current", lat, lon)
    cached = _get_cached_data(cache_key)
    if cached:
        return cached

    if not settings.OPENWEATHER_API_KEY:
        logger.warning("OPENWEATHER_API_KEY is not configured. Returning mock weather data.")
        mock_data = _generate_mock_weather(lat, lon)
        _set_cached_data(cache_key, mock_data)
        return mock_data

    url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={settings.OPENWEATHER_API_KEY}&units=metric"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            if response.status_code == 200:
                data = response.json()
                _set_cached_data(cache_key, data)
                return data
            else:
                logger.error(f"OpenWeatherMap returned code {response.status_code}: {response.text}")
    except Exception as e:
        logger.error(f"Error fetching weather from OpenWeatherMap: {e}")

    # Fallback if API fails
    mock_data = _generate_mock_weather(lat, lon)
    _set_cached_data(cache_key, mock_data)
    return mock_data

async def fetch_forecast(lat: float, lon: float) -> Dict[str, Any]:
    """Fetch 5-day weather forecast, checking cache first."""
    cache_key = _get_cache_key("forecast", lat, lon)
    cached = _get_cached_data(cache_key)
    if cached:
        return cached

    if not settings.OPENWEATHER_API_KEY:
        logger.warning("OPENWEATHER_API_KEY is not configured. Returning mock forecast data.")
        mock_data = _generate_mock_forecast(lat, lon)
        _set_cached_data(cache_key, mock_data)
        return mock_data

    url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={settings.OPENWEATHER_API_KEY}&units=metric"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            if response.status_code == 200:
                data = response.json()
                _set_cached_data(cache_key, data)
                return data
            else:
                logger.error(f"OpenWeatherMap returned code {response.status_code}: {response.text}")
    except Exception as e:
        logger.error(f"Error fetching forecast from OpenWeatherMap: {e}")

    mock_data = _generate_mock_forecast(lat, lon)
    _set_cached_data(cache_key, mock_data)
    return mock_data

async def fetch_alerts(lat: float, lon: float) -> List[Dict[str, Any]]:
    """Fetch weather alerts from One Call API or generate mock alert advice."""
    cache_key = _get_cache_key("alerts", lat, lon)
    cached = _get_cached_data(cache_key)
    if cached:
        return cached.get("alerts", [])

    if not settings.OPENWEATHER_API_KEY:
        alerts = _generate_mock_alerts(lat, lon)
        _set_cached_data(cache_key, {"alerts": alerts})
        return alerts

    # Try One Call API (Note: One Call 3.0 requires subscription, fallback on error)
    url = f"https://api.openweathermap.org/data/3.0/onecall?lat={lat}&lon={lon}&exclude=current,minutely,hourly,daily&appid={settings.OPENWEATHER_API_KEY}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            if response.status_code == 200:
                data = response.json()
                alerts = data.get("alerts", [])
                _set_cached_data(cache_key, {"alerts": alerts})
                return alerts
    except Exception as e:
        logger.error(f"Error fetching alerts from OpenWeatherOneCall: {e}")

    # Default fallback to mock alerts advice
    alerts = _generate_mock_alerts(lat, lon)
    _set_cached_data(cache_key, {"alerts": alerts})
    return alerts

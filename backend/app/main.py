"""
KrishiMitra Backend - Main Application Entry Point
"""
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from loguru import logger
import time

from app.config import settings
from app.database import engine, Base
from app.core.exceptions import KrishiMitraException
from app.routers import (
    auth, users, weather, mandi, crops,
    farm_diary, schemes, community, marketplace,
    documents, ai_assistant, notifications, admin,
    profit_calculator, irrigation
)

# Ensure static directory exists and mount it
static_dir = Path(__file__).resolve().parent / "static"
static_dir.mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    logger.info(f"🌱 Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    try:
        from app.database import create_tables
        await create_tables()
        logger.info("🗄️ Database tables initialized")
    except Exception as e:
        logger.warning(f"Could not auto-initialize DB tables: {e}")
    yield
    logger.info("🛑 Shutting down KrishiMitra backend...")


# Rate limiter
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="KrishiMitra API",
    description="""
    ## KrishiMitra - From Seed to Success 🌱
    
    Complete REST API for the KrishiMitra farmer super-app.
    """,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Mount static files for media uploads
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# GZip compression
app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.middleware("http")
async def add_request_id_and_timing(request: Request, call_next):
    """Add request ID and timing headers."""
    import uuid
    request_id = str(uuid.uuid4())[:8]
    start_time = time.time()
    
    response = await call_next(request)
    
    process_time = (time.time() - start_time) * 1000
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time"] = f"{process_time:.2f}ms"
    
    logger.info(
        f"{request.method} {request.url.path} "
        f"[{response.status_code}] {process_time:.2f}ms [{request_id}]"
    )
    return response


@app.exception_handler(KrishiMitraException)
async def krishimitra_exception_handler(request: Request, exc: KrishiMitraException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "error_code": exc.error_code}
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again later."}
    )


# Health check
@app.get("/health", tags=["System"])
@app.get("/api/v1/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": "production" if not settings.DEBUG else "development"
    }


@app.get("/", tags=["System"])
async def root():
    return {
        "message": "🌱 Welcome to KrishiMitra API",
        "docs": "/docs",
        "version": settings.APP_VERSION
    }


# Register all routers
API_PREFIX = "/api/v1"

app.include_router(auth.router, prefix=f"{API_PREFIX}/auth", tags=["Authentication"])
app.include_router(users.router, prefix=f"{API_PREFIX}/users", tags=["Users"])
app.include_router(weather.router, prefix=f"{API_PREFIX}/weather", tags=["Weather"])
app.include_router(mandi.router, prefix=f"{API_PREFIX}/mandi", tags=["Mandi Prices"])
app.include_router(crops.router, prefix=f"{API_PREFIX}/crops", tags=["Crops"])
app.include_router(farm_diary.router, prefix=f"{API_PREFIX}/farm-diary", tags=["Farm Diary"])
app.include_router(schemes.router, prefix=f"{API_PREFIX}/schemes", tags=["Government Schemes"])
app.include_router(community.router, prefix=f"{API_PREFIX}/community", tags=["Community"])
app.include_router(marketplace.router, prefix=f"{API_PREFIX}/marketplace", tags=["Marketplace"])
app.include_router(documents.router, prefix=f"{API_PREFIX}/documents", tags=["Documents"])
app.include_router(ai_assistant.router, prefix=f"{API_PREFIX}/ai-assistant", tags=["AI Assistant"])
app.include_router(notifications.router, prefix=f"{API_PREFIX}/notifications", tags=["Notifications"])
app.include_router(admin.router, prefix=f"{API_PREFIX}/admin", tags=["Admin"])
app.include_router(profit_calculator.router, prefix=f"{API_PREFIX}/profit-calculator", tags=["Profit Calculator"])
app.include_router(irrigation.router, prefix=f"{API_PREFIX}/irrigation", tags=["Irrigation"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        workers=1 if settings.DEBUG else 4,
        log_level="info",
    )

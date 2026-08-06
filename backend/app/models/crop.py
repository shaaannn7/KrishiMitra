"""
Crop-related SQLAlchemy Models
"""
import uuid
import enum
from datetime import datetime, date
from typing import Optional, List

from sqlalchemy import String, Float, Text, JSON, Boolean, Date, DateTime, Enum as SAEnum, ForeignKey, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base


class SeasonEnum(str, enum.Enum):
    kharif = "kharif"
    rabi = "rabi"
    zaid = "zaid"
    perennial = "perennial"


class CalendarEventTypeEnum(str, enum.Enum):
    sowing = "sowing"
    fertilizer = "fertilizer"
    irrigation = "irrigation"
    harvest = "harvest"
    spraying = "spraying"
    weeding = "weeding"
    other = "other"


class Crop(Base):
    __tablename__ = "crops"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    hindi_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    local_names: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)  # {language: name}

    season: Mapped[str] = mapped_column(SAEnum(SeasonEnum), nullable=False)
    soil_types: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)  # ["black", "red"]
    min_rainfall_mm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    max_rainfall_mm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    min_temp_celsius: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    max_temp_celsius: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    growing_period_days: Mapped[Optional[int]] = mapped_column(nullable=True)

    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Profitability (per acre averages)
    avg_yield_quintals_per_acre: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    avg_market_price_per_quintal: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    avg_input_cost_per_acre: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class CropRecommendation(Base):
    __tablename__ = "crop_recommendations"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    soil_type: Mapped[str] = mapped_column(String(50), nullable=False)
    region: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    season: Mapped[str] = mapped_column(String(50), nullable=False)
    water_availability_mm_per_day: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    farm_size_acres: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    recommended_crops: Mapped[list] = mapped_column(JSON, nullable=False)  # [{name, score, risk, ...}]
    ai_reasoning: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship("User")


class CropCalendarEvent(Base):
    __tablename__ = "crop_calendar_events"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    crop_name: Mapped[str] = mapped_column(String(100), nullable=False)
    event_type: Mapped[str] = mapped_column(SAEnum(CalendarEventTypeEnum), nullable=False)
    scheduled_date: Mapped[date] = mapped_column(Date, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    sms_reminder: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    reminder_sent: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    field_area_acres: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship("User")


class CropDiseaseDetection(Base):
    __tablename__ = "crop_disease_detections"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    crop_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    disease_name: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    confidence_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    severity: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)  # mild/moderate/severe
    treatment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    prevention: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ai_response: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped[Optional["User"]] = relationship("User")

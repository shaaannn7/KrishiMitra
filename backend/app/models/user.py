"""
SQLAlchemy User Model
"""
import uuid
from datetime import datetime, timezone
from typing import Optional, List
import enum

from sqlalchemy import String, Boolean, Float, DateTime, Text, JSON, Enum as SAEnum, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base


class LanguageEnum(str, enum.Enum):
    en = "en"
    hi = "hi"
    mr = "mr"
    ta = "ta"
    te = "te"
    kn = "kn"
    bn = "bn"
    pa = "pa"
    gu = "gu"
    ml = "ml"


class SoilTypeEnum(str, enum.Enum):
    black = "black"
    red = "red"
    alluvial = "alluvial"
    sandy = "sandy"
    loamy = "loamy"
    clay = "clay"
    laterite = "laterite"


class IrrigationMethodEnum(str, enum.Enum):
    drip = "drip"
    sprinkler = "sprinkler"
    flood = "flood"
    rainfed = "rainfed"
    canal = "canal"
    borewell = "borewell"


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    phone: Mapped[str] = mapped_column(String(15), unique=True, index=True, nullable=False)
    email: Mapped[Optional[str]] = mapped_column(String(255), unique=True, nullable=True)
    name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # Location
    village: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    district: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    pincode: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)

    # Farm details
    farm_size_acres: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    soil_type: Mapped[Optional[str]] = mapped_column(
        SAEnum(SoilTypeEnum), nullable=True
    )
    irrigation_method: Mapped[Optional[str]] = mapped_column(
        SAEnum(IrrigationMethodEnum), nullable=True
    )
    crops_grown: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)

    # Preferences
    language: Mapped[str] = mapped_column(
        SAEnum(LanguageEnum), default=LanguageEnum.hi, nullable=False
    )

    # Account status
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Profile
    profile_picture_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # OTP
    otp_code: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    otp_expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    otp_attempts: Mapped[int] = mapped_column(default=0, nullable=False)

    # Timestamps
    last_login: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    farm_diary_entries: Mapped[List["FarmDiaryEntry"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    notifications: Mapped[List["Notification"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    documents: Mapped[List["Document"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    community_questions: Mapped[List["CommunityQuestion"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("idx_users_state_district", "state", "district"),
        Index("idx_users_created_at", "created_at"),
    )

    def __repr__(self):
        return f"<User {self.phone} - {self.name}>"

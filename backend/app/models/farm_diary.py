"""
Farm Diary SQLAlchemy Model
"""
import uuid
import enum
from datetime import datetime, date
from typing import Optional

from sqlalchemy import String, Float, Date, DateTime, Text, JSON, Enum as SAEnum, ForeignKey, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base


class ActivityTypeEnum(str, enum.Enum):
    sowing = "sowing"
    irrigation = "irrigation"
    fertilizer = "fertilizer"
    pesticide = "pesticide"
    harvest = "harvest"
    sale = "sale"
    maintenance = "maintenance"
    purchase = "purchase"
    other = "other"


class ExpenseCategoryEnum(str, enum.Enum):
    seeds = "seeds"
    fertilizer = "fertilizer"
    pesticide = "pesticide"
    labor = "labor"
    equipment = "equipment"
    irrigation = "irrigation"
    transport = "transport"
    other = "other"


class FarmDiaryEntry(Base):
    __tablename__ = "farm_diary_entries"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    activity_type: Mapped[str] = mapped_column(SAEnum(ActivityTypeEnum), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Financial tracking
    expense_amount: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    expense_category: Mapped[Optional[str]] = mapped_column(SAEnum(ExpenseCategoryEnum), nullable=True)
    income_amount: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # Farm details
    crop_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    field_area_acres: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    quantity: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    quantity_unit: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    # Context
    weather_condition: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    images: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship("User", back_populates="farm_diary_entries")

    def __repr__(self):
        return f"<FarmDiaryEntry {self.date} - {self.activity_type} - ₹{self.expense_amount}>"

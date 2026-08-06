"""
Mandi Price SQLAlchemy Model
"""
import uuid
from datetime import datetime, date
from typing import Optional

from sqlalchemy import String, Float, Date, DateTime, Numeric, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.database import Base


class MandiPrice(Base):
    __tablename__ = "mandi_prices"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    crop_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    mandi_name: Mapped[str] = mapped_column(String(200), nullable=False)
    district: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False, index=True)

    # Prices per quintal (100 kg) in INR
    min_price: Mapped[float] = mapped_column(Float, nullable=False)
    max_price: Mapped[float] = mapped_column(Float, nullable=False)
    modal_price: Mapped[float] = mapped_column(Float, nullable=False)  # Most common trading price

    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    unit: Mapped[str] = mapped_column(String(20), default="Quintal", nullable=False)

    # Geolocation (optional)
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("idx_mandi_crop_state_date", "crop_name", "state", "date"),
        Index("idx_mandi_state_date", "state", "date"),
    )

    def __repr__(self):
        return f"<MandiPrice {self.crop_name} @ {self.mandi_name}: ₹{self.modal_price}/q>"

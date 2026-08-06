"""
Government Scheme SQLAlchemy Model
"""
import uuid
import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Boolean, Text, JSON, DateTime, Enum as SAEnum, ForeignKey, Date
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base


class SchemeCategoryEnum(str, enum.Enum):
    subsidy = "subsidy"
    insurance = "insurance"
    loan = "loan"
    training = "training"
    equipment = "equipment"
    market_access = "market_access"
    other = "other"


class GovernmentScheme(Base):
    __tablename__ = "government_schemes"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(300), nullable=False, index=True)
    hindi_name: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    benefits: Mapped[str] = mapped_column(Text, nullable=False)
    application_process: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Eligibility
    eligibility_criteria: Mapped[dict] = mapped_column(JSON, nullable=False)
    required_documents: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)

    # Metadata
    official_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    ministry: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)  # NULL = central scheme
    category: Mapped[str] = mapped_column(SAEnum(SchemeCategoryEnum), nullable=False)
    benefit_amount: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    deadline: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    def __repr__(self):
        return f"<GovernmentScheme {self.name}>"


class UserSchemeApplication(Base):
    __tablename__ = "user_scheme_applications"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    scheme_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("government_schemes.id", ondelete="CASCADE"), nullable=False
    )
    status: Mapped[str] = mapped_column(String(50), default="interested", nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    applied_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship("User")
    scheme: Mapped["GovernmentScheme"] = relationship("GovernmentScheme")

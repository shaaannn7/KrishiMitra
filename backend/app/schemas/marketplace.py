"""
Marketplace Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

from app.models.marketplace import ProductCategoryEnum, OrderStatusEnum

class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=300)
    description: Optional[str] = None
    category: ProductCategoryEnum
    price: float = Field(..., gt=0.0)
    unit: str = Field(..., min_length=1, max_length=50)  # e.g., kg, liter, piece
    quantity_available: float = Field(..., ge=0.0)
    images: Optional[List[str]] = Field(default_factory=list)
    state: Optional[str] = None
    district: Optional[str] = None
    is_organic: bool = False
    brand: Optional[str] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[ProductCategoryEnum] = None
    price: Optional[float] = Field(None, gt=0.0)
    unit: Optional[str] = None
    quantity_available: Optional[float] = Field(None, ge=0.0)
    images: Optional[List[str]] = None
    state: Optional[str] = None
    district: Optional[str] = None
    is_active: Optional[bool] = None
    is_organic: Optional[bool] = None
    brand: Optional[str] = None

class ProductResponse(BaseModel):
    id: uuid.UUID
    seller_id: uuid.UUID
    name: str
    description: Optional[str] = None
    category: ProductCategoryEnum
    price: float
    unit: str
    quantity_available: float
    images: Optional[List[str]] = None
    state: Optional[str] = None
    district: Optional[str] = None
    is_active: bool
    is_organic: bool
    brand: Optional[str] = None
    rating_avg: float
    rating_count: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    product_id: uuid.UUID
    quantity: float = Field(..., gt=0.0)
    delivery_address: Dict[str, Any] = Field(..., description="Details of delivery address: street, city, state, pincode")
    payment_id: Optional[str] = None
    notes: Optional[str] = None

class OrderResponse(BaseModel):
    id: uuid.UUID
    buyer_id: uuid.UUID
    seller_id: uuid.UUID
    product_id: uuid.UUID
    quantity: float
    unit_price: float
    total_amount: float
    status: OrderStatusEnum
    delivery_address: Optional[Dict[str, Any]] = None
    payment_id: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    product: Optional[ProductResponse] = None

    class Config:
        from_attributes = True

class CartItemCreate(BaseModel):
    product_id: uuid.UUID
    quantity: float = Field(1.0, gt=0.0)

class CartItemUpdate(BaseModel):
    quantity: float = Field(..., gt=0.0)

class CartItemResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    product_id: uuid.UUID
    quantity: float
    created_at: datetime
    product: ProductResponse

    class Config:
        from_attributes = True

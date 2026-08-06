"""
Marketplace API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, delete
from typing import Optional, List
import uuid

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.marketplace import Product, Order, CartItem, ProductCategoryEnum, OrderStatusEnum
from app.models.user import User
from app.schemas.marketplace import (
    ProductCreate, ProductUpdate, ProductResponse,
    OrderCreate, OrderResponse, CartItemResponse, CartItemCreate, CartItemUpdate
)

router = APIRouter()

# --- PRODUCTS CRUD ---

@router.get("/products", response_model=List[ProductResponse])
async def list_products(
    db: DBSession,
    category: Optional[ProductCategoryEnum] = Query(None),
    state: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    """
    Search and filter products (seeds, fertilizers, tools, produce) listed in the marketplace.
    """
    stmt = select(Product).where(Product.is_active == True)
    filters = []
    
    if category:
        filters.append(Product.category == category)
    if state:
        filters.append(Product.state.ilike(f"%{state}%"))
    if search:
        filters.append(
            or_(
                Product.name.ilike(f"%{search}%"),
                Product.description.ilike(f"%{search}%"),
                Product.brand.ilike(f"%{search}%")
            )
        )
        
    if filters:
        stmt = stmt.where(and_(*filters))
        
    stmt = stmt.order_by(Product.created_at.desc())
    result = await db.execute(stmt)
    return list(result.scalars().all())

@router.get("/products/{product_id}", response_model=ProductResponse)
async def get_product_details(product_id: uuid.UUID, db: DBSession):
    """
    Get details of a single product.
    """
    stmt = select(Product).where(Product.id == product_id)
    res = await db.execute(stmt)
    product = res.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    payload: ProductCreate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Publish a new crop, tool, or equipment listing for sale.
    """
    product = Product(
        id=uuid.uuid4(),
        seller_id=current_user.id,
        name=payload.name,
        description=payload.description,
        category=payload.category,
        price=payload.price,
        unit=payload.unit,
        quantity_available=payload.quantity_available,
        images=payload.images,
        state=payload.state or current_user.state,
        district=payload.district or current_user.district,
        is_organic=payload.is_organic,
        brand=payload.brand
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product

@router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: uuid.UUID,
    payload: ProductUpdate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Update details of a listed product (owner only).
    """
    stmt = select(Product).where(
        and_(Product.id == product_id, Product.seller_id == current_user.id)
    )
    res = await db.execute(stmt)
    product = res.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found or access denied")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, val in update_data.items():
        setattr(product, key, val)
        
    await db.commit()
    await db.refresh(product)
    return product

@router.delete("/products/{product_id}", status_code=status.HTTP_200_OK)
async def delete_product(product_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Remove product from marketplace list.
    """
    stmt = delete(Product).where(
        and_(Product.id == product_id, Product.seller_id == current_user.id)
    )
    result = await db.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found or access denied")
    await db.commit()
    return {"message": "Product removed successfully"}

# --- ORDERS ---

@router.post("/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def place_order(payload: OrderCreate, current_user: CurrentUser, db: DBSession):
    """
    Place a purchase order, calculating pricing and checking stock availability.
    """
    # Fetch product
    p_stmt = select(Product).where(Product.id == payload.product_id)
    p_res = await db.execute(p_stmt)
    product = p_res.scalar_one_or_none()
    
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found or unavailable")
        
    if product.quantity_available < payload.quantity:
        raise HTTPException(
            status_code=400, 
            detail=f"Insufficient stock. Available: {product.quantity_available} {product.unit}"
        )
        
    # Check that buyer is not the seller
    if product.seller_id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot purchase your own product listings")
        
    total_amount = product.price * payload.quantity
    
    order = Order(
        id=uuid.uuid4(),
        buyer_id=current_user.id,
        seller_id=product.seller_id,
        product_id=product.id,
        quantity=payload.quantity,
        unit_price=product.price,
        total_amount=total_amount,
        status=OrderStatusEnum.pending,
        delivery_address=payload.delivery_address,
        payment_id=payload.payment_id,
        notes=payload.notes
    )
    
    # Deduct stock
    product.quantity_available -= payload.quantity
    
    db.add(order)
    await db.commit()
    await db.refresh(order)
    
    order.product = product
    return order

@router.get("/orders/buyer", response_model=List[OrderResponse])
async def get_buyer_orders(current_user: CurrentUser, db: DBSession):
    """
    Retrieve list of orders purchased by the current user.
    """
    stmt = select(Order).where(Order.buyer_id == current_user.id).order_by(Order.created_at.desc())
    res = await db.execute(stmt)
    orders = res.scalars().all()
    
    for o in orders:
        p_stmt = select(Product).where(Product.id == o.product_id)
        p_res = await db.execute(p_stmt)
        o.product = p_res.scalar_one_or_none()
        
    return list(orders)

@router.get("/orders/seller", response_model=List[OrderResponse])
async def get_seller_orders(current_user: CurrentUser, db: DBSession):
    """
    Retrieve list of incoming sales orders for listings published by the current user.
    """
    stmt = select(Order).where(Order.seller_id == current_user.id).order_by(Order.created_at.desc())
    res = await db.execute(stmt)
    orders = res.scalars().all()
    
    for o in orders:
        p_stmt = select(Product).where(Product.id == o.product_id)
        p_res = await db.execute(p_stmt)
        o.product = p_res.scalar_one_or_none()
        
    return list(orders)

@router.get("/orders/{order_id}", response_model=OrderResponse)
async def get_order_details(order_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Get detailed status of a specific order.
    """
    stmt = select(Order).where(
        and_(
            Order.id == order_id,
            or_(Order.buyer_id == current_user.id, Order.seller_id == current_user.id)
        )
    )
    res = await db.execute(stmt)
    order = res.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    p_stmt = select(Product).where(Product.id == order.product_id)
    p_res = await db.execute(p_stmt)
    order.product = p_res.scalar_one_or_none()
    
    return order

@router.put("/orders/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: uuid.UUID,
    status_val: OrderStatusEnum,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Modify order shipment and delivery status (seller/admin only).
    """
    stmt = select(Order).where(Order.id == order_id)
    res = await db.execute(stmt)
    order = res.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    # Check permission
    if order.seller_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="You do not have permission to manage this order status")
        
    order.status = status_val
    await db.commit()
    await db.refresh(order)
    
    p_stmt = select(Product).where(Product.id == order.product_id)
    p_res = await db.execute(p_stmt)
    order.product = p_res.scalar_one_or_none()
    
    return order

# --- CART CRUD ---

@router.get("/cart", response_model=List[CartItemResponse])
async def list_cart_items(current_user: CurrentUser, db: DBSession):
    """
    Get all products currently saved in the shopping cart.
    """
    stmt = select(CartItem).where(CartItem.user_id == current_user.id)
    res = await db.execute(stmt)
    items = res.scalars().all()
    
    valid_items = []
    for item in items:
        p_stmt = select(Product).where(Product.id == item.product_id)
        p_res = await db.execute(p_stmt)
        prod = p_res.scalar_one_or_none()
        if prod:
            item.product = prod
            valid_items.append(item)
            
    return valid_items

@router.post("/cart", response_model=CartItemResponse, status_code=status.HTTP_201_CREATED)
async def add_item_to_cart(payload: CartItemCreate, current_user: CurrentUser, db: DBSession):
    """
    Add product listing with quantity into the shopping cart.
    """
    # Verify product exists
    p_stmt = select(Product).where(Product.id == payload.product_id)
    p_res = await db.execute(p_stmt)
    product = p_res.scalar_one_or_none()
    
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found or unavailable")
        
    # Check if item already exists in user cart
    stmt = select(CartItem).where(
        and_(CartItem.user_id == current_user.id, CartItem.product_id == payload.product_id)
    )
    res = await db.execute(stmt)
    cart_item = res.scalar_one_or_none()
    
    if cart_item:
        cart_item.quantity += payload.quantity
    else:
        cart_item = CartItem(
            id=uuid.uuid4(),
            user_id=current_user.id,
            product_id=payload.product_id,
            quantity=payload.quantity
        )
        db.add(cart_item)
        
    await db.commit()
    await db.refresh(cart_item)
    cart_item.product = product
    return cart_item

@router.put("/cart/{item_id}", response_model=CartItemResponse)
async def update_cart_item(
    item_id: uuid.UUID,
    payload: CartItemUpdate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Modify quantity of an item in the cart.
    """
    stmt = select(CartItem).where(
        and_(CartItem.id == item_id, CartItem.user_id == current_user.id)
    )
    res = await db.execute(stmt)
    item = res.scalar_one_or_none()
    
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
        
    item.quantity = payload.quantity
    await db.commit()
    await db.refresh(item)
    
    p_stmt = select(Product).where(Product.id == item.product_id)
    p_res = await db.execute(p_stmt)
    prod = p_res.scalar_one_or_none()
    if not prod:
        raise HTTPException(status_code=404, detail="Associated product no longer exists")
    item.product = prod
    
    return item

@router.delete("/cart/{item_id}", status_code=status.HTTP_200_OK)
async def remove_item_from_cart(item_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Remove an item from the cart.
    """
    stmt = delete(CartItem).where(
        and_(CartItem.id == item_id, CartItem.user_id == current_user.id)
    )
    res = await db.execute(stmt)
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Cart item not found")
    await db.commit()
    return {"message": "Item removed from cart successfully"}

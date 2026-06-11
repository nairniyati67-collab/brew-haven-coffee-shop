"""Order placement and management routes."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.cart import Cart
from app.models.coffee import CoffeeProduct
from app.models.order import Order, OrderItem, OrderStatus
from app.models.user import User, UserRole
from app.schemas.order import OrderResponse, OrderStatusUpdate, PlaceOrderResponse
from app.utils.deps import get_current_admin, get_current_user

router = APIRouter(prefix="/api/orders", tags=["Orders"])


@router.post("/place", response_model=PlaceOrderResponse, status_code=status.HTTP_201_CREATED)
def place_order(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Place an order from the current user's cart."""
    cart_items = (
        db.query(Cart)
        .options(joinedload(Cart.product))
        .filter(Cart.user_id == current_user.id)
        .all()
    )

    if not cart_items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

    total_amount = 0.0
    order_items_data = []

    for item in cart_items:
        if item.product.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for {item.product.name}",
            )
        line_total = item.product.price * item.quantity
        total_amount += line_total
        order_items_data.append(
            {
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price": item.product.price,
            }
        )

    order = Order(
        user_id=current_user.id,
        total_amount=round(total_amount, 2),
        order_status=OrderStatus.PENDING,
    )
    db.add(order)
    db.flush()

    for item_data in order_items_data:
        order_item = OrderItem(order_id=order.id, **item_data)
        db.add(order_item)
        product = db.query(CoffeeProduct).filter(CoffeeProduct.id == item_data["product_id"]).first()
        product.stock_quantity -= item_data["quantity"]

    db.query(Cart).filter(Cart.user_id == current_user.id).delete()
    db.commit()
    db.refresh(order)

    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order.id)
        .first()
    )

    return PlaceOrderResponse(message="Order placed successfully", order=order)


@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get order history for the current user."""
    orders = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return orders


@router.get("/", response_model=List[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """Get all orders (Admin only)."""
    orders = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .order_by(Order.created_at.desc())
        .all()
    )
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific order by ID."""
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if current_user.role != UserRole.ADMIN and order.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    return order


@router.put("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """Update order status (Admin only)."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    order.order_status = OrderStatus(status_data.order_status)
    db.commit()
    db.refresh(order)

    return (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )


@router.put("/{order_id}/cancel", response_model=OrderResponse)
def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Cancel an order (customer can cancel pending orders)."""
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if current_user.role != UserRole.ADMIN and order.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    if order.order_status not in (OrderStatus.PENDING, OrderStatus.PREPARING):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending or preparing orders can be cancelled",
        )

    for item in order.items:
        product = db.query(CoffeeProduct).filter(CoffeeProduct.id == item.product_id).first()
        if product:
            product.stock_quantity += item.quantity

    order.order_status = OrderStatus.CANCELLED
    db.commit()
    db.refresh(order)
    return order

"""Admin dashboard statistics and management routes."""

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.coffee import CoffeeProduct
from app.models.order import Order, OrderItem, OrderStatus
from app.models.user import User
from app.schemas.admin import AdminDashboardResponse, DashboardStats
from app.schemas.order import OrderResponse
from app.utils.deps import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin Dashboard"])


@router.get("/dashboard", response_model=AdminDashboardResponse)
def get_dashboard(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    """Get admin dashboard statistics and recent orders."""
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_revenue = (
        db.query(func.coalesce(func.sum(Order.total_amount), 0))
        .filter(Order.order_status != OrderStatus.CANCELLED)
        .scalar()
        or 0
    )
    total_products = db.query(func.count(CoffeeProduct.id)).scalar() or 0

    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .order_by(Order.created_at.desc())
        .limit(10)
        .all()
    )

    return AdminDashboardResponse(
        stats=DashboardStats(
            total_users=total_users,
            total_orders=total_orders,
            total_revenue=round(float(total_revenue), 2),
            total_products=total_products,
        ),
        recent_orders=recent_orders,
    )


@router.get("/users", response_model=list)
def get_all_users(db: Session = Depends(get_db), _: User = Depends(get_current_admin)):
    """Get all registered users."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role.value,
            "created_at": u.created_at.isoformat(),
        }
        for u in users
    ]

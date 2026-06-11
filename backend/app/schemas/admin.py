"""Admin dashboard Pydantic schemas."""

from typing import List

from pydantic import BaseModel

from app.schemas.order import OrderResponse


class DashboardStats(BaseModel):
    total_users: int
    total_orders: int
    total_revenue: float
    total_products: int


class AdminDashboardResponse(BaseModel):
    stats: DashboardStats
    recent_orders: List[OrderResponse]

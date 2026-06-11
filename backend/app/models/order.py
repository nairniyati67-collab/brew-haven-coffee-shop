"""Order and order item models for purchase management."""

import enum
from datetime import datetime

from sqlalchemy import Column, DateTime, Enum, Float, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.database import Base


class OrderStatus(str, enum.Enum):
  PENDING = "pending"
  PREPARING = "preparing"
  COMPLETED = "completed"
  CANCELLED = "cancelled"


class Order(Base):
  __tablename__ = "orders"

  id = Column(Integer, primary_key=True, index=True)
  user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
  total_amount = Column(Float, nullable=False)
  order_status = Column(Enum(OrderStatus), default=OrderStatus.PENDING, nullable=False)
  created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

  user = relationship("User", backref="orders")
  items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
  __tablename__ = "order_items"

  id = Column(Integer, primary_key=True, index=True)
  order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
  product_id = Column(Integer, ForeignKey("coffee_products.id"), nullable=False)
  quantity = Column(Integer, nullable=False)
  price = Column(Float, nullable=False)

  order = relationship("Order", back_populates="items")
  product = relationship("CoffeeProduct")

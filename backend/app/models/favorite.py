"""Favorite coffees model for customer preferences."""

from sqlalchemy import Column, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database import Base


class Favorite(Base):
  __tablename__ = "favorites"

  id = Column(Integer, primary_key=True, index=True)
  user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
  product_id = Column(Integer, ForeignKey("coffee_products.id", ondelete="CASCADE"), nullable=False)

  __table_args__ = (UniqueConstraint("user_id", "product_id", name="uq_user_product_favorite"),)

  user = relationship("User", backref="favorites")
  product = relationship("CoffeeProduct")

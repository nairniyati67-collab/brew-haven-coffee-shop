"""Shopping cart model linking users to coffee products."""

from sqlalchemy import Column, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.database import Base


class Cart(Base):
  __tablename__ = "cart"

  id = Column(Integer, primary_key=True, index=True)
  user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
  product_id = Column(Integer, ForeignKey("coffee_products.id", ondelete="CASCADE"), nullable=False)
  quantity = Column(Integer, default=1, nullable=False)

  user = relationship("User", backref="cart_items")
  product = relationship("CoffeeProduct")

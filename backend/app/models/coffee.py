"""Coffee product model for menu and inventory management."""

from sqlalchemy import Column, Float, Integer, String, Text

from app.database import Base


class CoffeeProduct(Base):
  __tablename__ = "coffee_products"

  id = Column(Integer, primary_key=True, index=True)
  name = Column(String(150), nullable=False, index=True)
  category = Column(String(50), nullable=False, index=True)
  description = Column(Text, nullable=True)
  price = Column(Float, nullable=False)
  image_url = Column(String(500), nullable=True)
  stock_quantity = Column(Integer, default=0, nullable=False)

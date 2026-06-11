"""Coffee product Pydantic schemas."""

from typing import Optional

from pydantic import BaseModel, Field


class CoffeeCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    category: str = Field(..., min_length=2, max_length=50)
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    image_url: Optional[str] = None
    stock_quantity: int = Field(default=0, ge=0)


class CoffeeUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=150)
    category: Optional[str] = Field(None, min_length=2, max_length=50)
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    image_url: Optional[str] = None
    stock_quantity: Optional[int] = Field(None, ge=0)


class CoffeeResponse(BaseModel):
    id: int
    name: str
    category: str
    description: Optional[str]
    price: float
    image_url: Optional[str]
    stock_quantity: int

    class Config:
        from_attributes = True

"""Cart Pydantic schemas."""

from pydantic import BaseModel, Field

from app.schemas.coffee import CoffeeResponse


class CartAdd(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartUpdate(BaseModel):
    quantity: int = Field(..., ge=1)


class CartResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    quantity: int
    product: CoffeeResponse

    class Config:
        from_attributes = True


class CartTotalResponse(BaseModel):
    items: list[CartResponse]
    total_price: float
    total_items: int

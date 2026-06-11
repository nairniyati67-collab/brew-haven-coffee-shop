"""Favorite coffee Pydantic schemas."""

from pydantic import BaseModel

from app.schemas.coffee import CoffeeResponse


class FavoriteCreate(BaseModel):
    product_id: int


class FavoriteResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    product: CoffeeResponse

    class Config:
        from_attributes = True

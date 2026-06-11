"""Coffee product CRUD and search routes."""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.coffee_images import COFFEE_IMAGE_MAP, DEFAULT_COFFEE_IMAGE
from app.database import get_db
from app.models.coffee import CoffeeProduct
from app.schemas.coffee import CoffeeCreate, CoffeeResponse, CoffeeUpdate
from app.utils.deps import get_current_admin

router = APIRouter(prefix="/api/coffee", tags=["Coffee Menu"])


@router.get("/", response_model=List[CoffeeResponse])
def get_coffees(
    search: Optional[str] = Query(None, description="Search by name or description"),
    category: Optional[str] = Query(None, description="Filter by category"),
    db: Session = Depends(get_db),
):
    """Get all coffee products with optional search and category filter."""
    query = db.query(CoffeeProduct)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (CoffeeProduct.name.ilike(search_term))
            | (CoffeeProduct.description.ilike(search_term))
        )

    if category:
        query = query.filter(CoffeeProduct.category.ilike(category))

    return query.order_by(CoffeeProduct.name).all()


@router.get("/categories", response_model=List[str])
def get_categories(db: Session = Depends(get_db)):
    """Get distinct coffee categories."""
    categories = db.query(CoffeeProduct.category).distinct().all()
    return sorted([c[0] for c in categories])


@router.get("/{coffee_id}", response_model=CoffeeResponse)
def get_coffee(coffee_id: int, db: Session = Depends(get_db)):
    """Get a single coffee product by ID."""
    coffee = db.query(CoffeeProduct).filter(CoffeeProduct.id == coffee_id).first()
    if not coffee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coffee not found")
    return coffee


@router.post("/", response_model=CoffeeResponse, status_code=status.HTTP_201_CREATED)
def create_coffee(
    coffee_data: CoffeeCreate,
    db: Session = Depends(get_db),
    _: None = Depends(get_current_admin),
):
    """Add a new coffee product (Admin only)."""
    data = coffee_data.model_dump()
    if not data.get("image_url"):
        data["image_url"] = COFFEE_IMAGE_MAP.get(data["name"], DEFAULT_COFFEE_IMAGE)
    coffee = CoffeeProduct(**data)
    db.add(coffee)
    db.commit()
    db.refresh(coffee)
    return coffee


@router.put("/{coffee_id}", response_model=CoffeeResponse)
def update_coffee(
    coffee_id: int,
    coffee_data: CoffeeUpdate,
    db: Session = Depends(get_db),
    _: None = Depends(get_current_admin),
):
    """Update a coffee product (Admin only)."""
    coffee = db.query(CoffeeProduct).filter(CoffeeProduct.id == coffee_id).first()
    if not coffee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coffee not found")

    update_data = coffee_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(coffee, field, value)

    db.commit()
    db.refresh(coffee)
    return coffee


@router.delete("/{coffee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_coffee(
    coffee_id: int,
    db: Session = Depends(get_db),
    _: None = Depends(get_current_admin),
):
    """Delete a coffee product (Admin only)."""
    coffee = db.query(CoffeeProduct).filter(CoffeeProduct.id == coffee_id).first()
    if not coffee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coffee not found")

    db.delete(coffee)
    db.commit()

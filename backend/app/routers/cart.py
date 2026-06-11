"""Shopping cart management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.cart import Cart
from app.models.coffee import CoffeeProduct
from app.models.user import User
from app.schemas.cart import CartAdd, CartResponse, CartTotalResponse, CartUpdate
from app.utils.deps import get_current_user

router = APIRouter(prefix="/api/cart", tags=["Cart"])


def _get_cart_items(db: Session, user_id: int):
    return (
        db.query(Cart)
        .options(joinedload(Cart.product))
        .filter(Cart.user_id == user_id)
        .all()
    )


@router.get("/", response_model=CartTotalResponse)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get current user's cart with total price."""
    items = _get_cart_items(db, current_user.id)
    total_price = sum(item.product.price * item.quantity for item in items)
    total_items = sum(item.quantity for item in items)
    return CartTotalResponse(items=items, total_price=round(total_price, 2), total_items=total_items)


@router.post("/add", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    cart_data: CartAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a product to the cart or increase quantity if already present."""
    product = db.query(CoffeeProduct).filter(CoffeeProduct.id == cart_data.product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    if product.stock_quantity < cart_data.quantity:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")

    existing = (
        db.query(Cart)
        .filter(Cart.user_id == current_user.id, Cart.product_id == cart_data.product_id)
        .first()
    )

    if existing:
        new_qty = existing.quantity + cart_data.quantity
        if product.stock_quantity < new_qty:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")
        existing.quantity = new_qty
        db.commit()
        db.refresh(existing)
        return db.query(Cart).options(joinedload(Cart.product)).filter(Cart.id == existing.id).first()

    cart_item = Cart(
        user_id=current_user.id,
        product_id=cart_data.product_id,
        quantity=cart_data.quantity,
    )
    db.add(cart_item)
    db.commit()
    db.refresh(cart_item)
    return db.query(Cart).options(joinedload(Cart.product)).filter(Cart.id == cart_item.id).first()


@router.put("/{cart_id}", response_model=CartResponse)
def update_cart_item(
    cart_id: int,
    cart_data: CartUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update quantity of a cart item."""
    cart_item = (
        db.query(Cart)
        .options(joinedload(Cart.product))
        .filter(Cart.id == cart_id, Cart.user_id == current_user.id)
        .first()
    )
    if not cart_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")
    if cart_item.product.stock_quantity < cart_data.quantity:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")

    cart_item.quantity = cart_data.quantity
    db.commit()
    db.refresh(cart_item)
    return cart_item


@router.delete("/{cart_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_cart(
    cart_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove an item from the cart."""
    cart_item = db.query(Cart).filter(Cart.id == cart_id, Cart.user_id == current_user.id).first()
    if not cart_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    db.delete(cart_item)
    db.commit()


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Clear all items from the cart."""
    db.query(Cart).filter(Cart.user_id == current_user.id).delete()
    db.commit()

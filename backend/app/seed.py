"""Database seed script with sample users and coffee products."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.coffee_images import COFFEE_IMAGE_MAP, DEFAULT_COFFEE_IMAGE
from app.database import SessionLocal, engine, Base
from app.models.coffee import CoffeeProduct
from app.models.user import User, UserRole
from app.utils.security import get_password_hash


def get_coffee_catalog():
    """Return coffee products with verified local image paths."""
    return [
        CoffeeProduct(
            name="Espresso Classic",
            category="Espresso",
            description="Rich and bold single shot espresso made from premium Arabica beans.",
            price=3.50,
            image_url=COFFEE_IMAGE_MAP["Espresso Classic"],
            stock_quantity=100,
        ),
        CoffeeProduct(
            name="Cappuccino Delight",
            category="Cappuccino",
            description="Perfect blend of espresso, steamed milk, and velvety foam.",
            price=4.99,
            image_url=COFFEE_IMAGE_MAP["Cappuccino Delight"],
            stock_quantity=80,
        ),
        CoffeeProduct(
            name="Caramel Latte",
            category="Latte",
            description="Smooth espresso with steamed milk and sweet caramel drizzle.",
            price=5.49,
            image_url=COFFEE_IMAGE_MAP["Caramel Latte"],
            stock_quantity=75,
        ),
        CoffeeProduct(
            name="Mocha Magic",
            category="Mocha",
            description="Chocolate-infused espresso with whipped cream topping.",
            price=5.99,
            image_url=COFFEE_IMAGE_MAP["Mocha Magic"],
            stock_quantity=60,
        ),
        CoffeeProduct(
            name="Cold Brew Supreme",
            category="Cold Brew",
            description="Slow-steeped cold brew coffee served over ice.",
            price=4.49,
            image_url=COFFEE_IMAGE_MAP["Cold Brew Supreme"],
            stock_quantity=90,
        ),
        CoffeeProduct(
            name="Vanilla Frappé",
            category="Frappé",
            description="Blended iced coffee with vanilla and whipped cream.",
            price=6.49,
            image_url=COFFEE_IMAGE_MAP["Vanilla Frappé"],
            stock_quantity=50,
        ),
        CoffeeProduct(
            name="Americano",
            category="Espresso",
            description="Espresso diluted with hot water for a smooth, rich flavor.",
            price=3.99,
            image_url=COFFEE_IMAGE_MAP["Americano"],
            stock_quantity=85,
        ),
        CoffeeProduct(
            name="Hazelnut Macchiato",
            category="Macchiato",
            description="Espresso marked with steamed milk and hazelnut syrup.",
            price=5.29,
            image_url=COFFEE_IMAGE_MAP["Hazelnut Macchiato"],
            stock_quantity=70,
        ),
        CoffeeProduct(
            name="Irish Coffee",
            category="Specialty",
            description="Hot coffee with Irish whiskey, sugar, and cream.",
            price=7.99,
            image_url=COFFEE_IMAGE_MAP["Irish Coffee"],
            stock_quantity=40,
        ),
        CoffeeProduct(
            name="Turkish Coffee",
            category="Specialty",
            description="Traditional finely ground coffee brewed in a cezve.",
            price=4.99,
            image_url=COFFEE_IMAGE_MAP["Turkish Coffee"],
            stock_quantity=55,
        ),
    ]


def fix_all_images(db=None):
    """Update every coffee product to use verified local image paths."""
    own_session = db is None
    if own_session:
        db = SessionLocal()
    try:
        updated = 0
        for product in db.query(CoffeeProduct).all():
            new_url = COFFEE_IMAGE_MAP.get(product.name, DEFAULT_COFFEE_IMAGE)
            if product.image_url != new_url:
                product.image_url = new_url
                updated += 1
        db.commit()
        print(f"[OK] Updated {updated} product image(s) to local paths")
        return updated
    finally:
        if own_session:
            db.close()


def seed_database():
    """Populate database with initial sample data."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(User).count() == 0:
            admin = User(
                full_name="Admin User",
                email="admin@brewhaven.com",
                password_hash=get_password_hash("admin123"),
                role=UserRole.ADMIN,
            )
            customer = User(
                full_name="John Customer",
                email="customer@brewhaven.com",
                password_hash=get_password_hash("customer123"),
                role=UserRole.CUSTOMER,
            )
            db.add_all([admin, customer])
            print("[OK] Created admin (admin@brewhaven.com / admin123)")
            print("[OK] Created customer (customer@brewhaven.com / customer123)")

        if db.query(CoffeeProduct).count() == 0:
            coffees = get_coffee_catalog()
            db.add_all(coffees)
            print(f"[OK] Created {len(coffees)} coffee products")
        else:
            fix_all_images(db)

        db.commit()
        print("\nDatabase seeded successfully!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()

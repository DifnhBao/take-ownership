"""Seed database with sample products."""
import json
from pathlib import Path
from sqlalchemy import delete, insert

from .db import get_engine, init_db, products, orders, order_items


def seed_database(engine=None):
    """Load seed data and reset database."""
    engine = engine if engine is not None else get_engine()
    
    # Initialize schema
    init_db(engine)
    
    # Load seed data
    seed_file = Path(__file__).resolve().parents[2] / "seed" / "seed-products.json"
    with open(seed_file, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    # Category mapping
    category_map = {
        "laptop": "Laptop",
        "dien-thoai": "Phone",
        "may-tinh-bang": "Tablet",
        "phu-kien": "Accessory",
    }
    
    with engine.begin() as conn:
        # Clear existing data
        conn.execute(delete(order_items))
        conn.execute(delete(orders))
        conn.execute(delete(products))
        
        # Insert products
        for product in data["products"]:
            # Map category slug to English name
            category = category_map.get(product["category"], product["category"])
            
            conn.execute(
                insert(products).values(
                    id=int(product["id"].replace("d", "")),
                    name=product["name"],
                    category=category,
                    grade=product["grade"],
                    battery=product["battery"],
                    price=product["price"],
                    stock=product["stock"],
                    description=product["description"],
                    image=product["image"],
                )
            )
    
    print("✅ Database seeded successfully")


if __name__ == "__main__":
    seed_database()

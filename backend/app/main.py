"""FastAPI application for Take Ownership shop."""
import os
import secrets
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, insert, update, delete, and_, inspect
from contextlib import asynccontextmanager

from .db import get_engine, init_db, products, orders, order_items
from .models import (
    Product,
    ProductCreate,
    ProductUpdate,
    Order,
    OrderCreate,
    OrderStatusUpdate,
    AdminOverview,
    CustomerInfo,
    OrderItemResponse,
    internal_product_id,
)
from .rules import calculate_shipping, validate_stock
from .seed_data import seed_database
from pydantic import ValidationError


engine = get_engine()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    if not inspect(engine).has_table('products'):
        seed_database(engine)
    else:
        init_db(engine)
    yield


app = FastAPI(lifespan=lifespan)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve images
seed_images = Path(__file__).parent.parent.parent / "seed" / "images"
if seed_images.exists():
    app.mount("/images", StaticFiles(directory=str(seed_images)), name="images")


@app.get("/api/products", response_model=list[Product])
def list_products(search: str = "", category: str = "", grade: str = ""):
    """List products with optional filters."""
    with engine.connect() as conn:
        query = select(products)
        
        conditions = []
        if search:
            conditions.append(products.c.name.ilike(f"%{search}%"))
        if category:
            conditions.append(products.c.category == category)
        if grade:
            conditions.append(products.c.grade == grade)
        
        if conditions:
            query = query.where(and_(*conditions))
        
        result = conn.execute(query)
        return [dict(row._mapping) for row in result]


@app.get("/api/products/{product_id}", response_model=Product)
def get_product(product_id: str):
    """Get single product."""
    try:
        product_id = internal_product_id(product_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Product not found") from exc
    with engine.connect() as conn:
        query = select(products).where(products.c.id == product_id)
        result = conn.execute(query).fetchone()
        if not result:
            raise HTTPException(status_code=404, detail="Product not found")
        return dict(result._mapping)


@app.post("/api/products", response_model=Product)
def create_product(product: ProductCreate):
    """Create new product."""
    with engine.connect() as conn:
        query = insert(products).values(**product.model_dump())
        result = conn.execute(query)
        conn.commit()
        
        new_id = result.inserted_primary_key[0]
        return get_product(new_id)


@app.put("/api/products/{product_id}", response_model=Product)
def update_product(product_id: str, product: ProductUpdate):
    """Update product."""
    try:
        product_id = internal_product_id(product_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Product not found") from exc
    updates = product.model_dump(exclude_unset=True)
    with engine.begin() as conn:
        current = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
        if current is None:
            raise HTTPException(status_code=404, detail="Product not found")
        merged = dict(current._mapping)
        merged.update(updates)
        try:
            validated = ProductCreate.model_validate(merged)
        except ValidationError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        if updates:
            conn.execute(update(products).where(products.c.id == product_id).values(**validated.model_dump()))
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
        return dict(row._mapping)


@app.delete("/api/products/{product_id}")
def delete_product(product_id: str):
    """Delete product."""
    try:
        product_id = internal_product_id(product_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Product not found") from exc
    with engine.connect() as conn:
        query = delete(products).where(products.c.id == product_id)
        result = conn.execute(query)
        conn.commit()
        
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
        
        return {"message": "Product deleted"}


@app.post("/api/orders", response_model=Order)
def create_order(order_data: OrderCreate):
    """Create new order with stock validation."""
    with engine.begin() as conn:
        # Validate stock and collect product details
        order_lines = []
        subtotal = 0
        
        for item in order_data.items:
            # Get product
            query = select(products).where(products.c.id == item.product_id)
            product = conn.execute(query).fetchone()
            
            if not product:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Product {item.product_id} not found"
                )
            
            # Validate stock
            if not validate_stock(item.quantity, product.stock):
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {product.name}"
                )
            
            line_total = product.price * item.quantity
            subtotal += line_total
            
            order_lines.append({
                "product_id": product.id,
                "product_name": product.name,
                "quantity": item.quantity,
                "unit_price": product.price,
            })
        
        # Calculate shipping and total
        shipping_fee = calculate_shipping(subtotal)
        total = subtotal + shipping_fee
        
        # Generate order code
        order_code = f"TO-{secrets.token_hex(4).upper()}"
        
        # Create order
        order_query = insert(orders).values(
            order_code=order_code,
            customer_name=order_data.customer.name,
            customer_phone=order_data.customer.phone,
            customer_email=order_data.customer.email,
            customer_address=order_data.customer.address,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
        )
        order_result = conn.execute(order_query)
        order_id = order_result.inserted_primary_key[0]
        
        # Create order items and update stock
        for item_data in order_data.items:
            item_line = next(
                line for line in order_lines 
                if line["product_id"] == item_data.product_id
            )
            
            # Insert order item
            item_query = insert(order_items).values(
                order_id=order_id,
                **item_line
            )
            conn.execute(item_query)
            
            # Decrement stock
            stock_query = (
                update(products)
                .where(
                    products.c.id == item_data.product_id,
                    products.c.stock >= item_data.quantity,
                )
                .values(stock=products.c.stock - item_data.quantity)
            )
            result = conn.execute(stock_query)
            if result.rowcount != 1:
                raise HTTPException(status_code=400, detail='Insufficient stock')
        
        # Fetch created order
        return get_order_by_id(conn, order_id)


def get_order_by_id(conn, order_id: int) -> Order:
    """Helper to fetch order with items."""
    # Get order
    order_query = select(orders).where(orders.c.id == order_id)
    order_row = conn.execute(order_query).fetchone()
    
    if not order_row:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Get order items
    items_query = select(order_items).where(order_items.c.order_id == order_id)
    items_rows = conn.execute(items_query).fetchall()
    
    return Order(
        id=order_row.id,
        order_code=order_row.order_code,
        customer=CustomerInfo(
            name=order_row.customer_name,
            phone=order_row.customer_phone,
            email=order_row.customer_email,
            address=order_row.customer_address,
        ),
        items=[
            OrderItemResponse(
                product_id=item.product_id,
                product_name=item.product_name,
                quantity=item.quantity,
                unit_price=item.unit_price,
            )
            for item in items_rows
        ],
        shipping_fee=order_row.shipping_fee,
        total=order_row.total,
        status=order_row.status,
        created_at=order_row.created_at,
    )


@app.get("/api/orders", response_model=list[Order])
def list_orders(phone: str = ""):
    """List orders, optionally filtered by phone."""
    with engine.connect() as conn:
        query = select(orders).order_by(orders.c.created_at.desc())
        
        if phone:
            query = query.where(orders.c.customer_phone == phone)
        
        order_rows = conn.execute(query).fetchall()
        
        # Fetch items for each order
        result = []
        for order_row in order_rows:
            result.append(get_order_by_id(conn, order_row.id))
        
        return result


@app.put("/api/orders/{order_id}/status", response_model=Order)
def update_order_status(order_id: int, status_update: OrderStatusUpdate):
    """Update order status. Cancelled orders restore stock once."""
    with engine.begin() as conn:
        # Get current order
        order_query = select(orders).where(orders.c.id == order_id)
        current_order = conn.execute(order_query).fetchone()
        
        if not current_order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        old_status = current_order.status
        new_status = status_update.status
        if old_status == "Cancelled" and new_status != "Cancelled":
            raise HTTPException(status_code=400, detail="Cancelled orders cannot be reopened")
        if old_status == new_status:
            return get_order_by_id(conn, order_id)
        
        # Update status
        update_query = (
            update(orders)
            .where(orders.c.id == order_id, orders.c.status == old_status)
            .values(status=new_status)
        )
        result = conn.execute(update_query)
        if result.rowcount != 1:
            raise HTTPException(status_code=409, detail="Order status changed; retry")
        
        # Restore stock if changing to Cancelled from non-Cancelled
        if new_status == "Cancelled" and old_status != "Cancelled":
            items_query = select(order_items).where(order_items.c.order_id == order_id)
            items = conn.execute(items_query).fetchall()
            
            for item in items:
                stock_query = (
                    update(products)
                    .where(products.c.id == item.product_id)
                    .values(stock=products.c.stock + item.quantity)
                )
                conn.execute(stock_query)
        
        return get_order_by_id(conn, order_id)


@app.get("/api/admin/overview", response_model=AdminOverview)
def get_admin_overview():
    """Get admin overview: revenue, order count, low stock items."""
    with engine.connect() as conn:
        # Calculate revenue (non-cancelled orders)
        orders_query = select(orders).where(orders.c.status != "Cancelled")
        orders_rows = conn.execute(orders_query).fetchall()
        revenue = sum(row.total for row in orders_rows)
        order_count = len(conn.execute(select(orders.c.id)).fetchall())
        
        # Get low stock items (stock <= 3)
        low_stock_query = select(products).where(products.c.stock <= 3)
        low_stock_rows = conn.execute(low_stock_query).fetchall()
        low_stock_items = [dict(row._mapping) for row in low_stock_rows]
        
        return AdminOverview(
            revenue=revenue,
            order_count=order_count,
            low_stock_items=low_stock_items,
        )


@app.post("/api/admin/seed")
def seed_endpoint():
    """Seed or reset database — used by E2E tests."""
    if os.environ.get("TAKE_OWNERSHIP_TEST") != "1":
        raise HTTPException(status_code=403, detail="Test endpoint disabled")
    if os.environ.get("DATABASE_URL") != "sqlite:///./test.db":
        raise HTTPException(status_code=403, detail="Isolated test database required")

    seed_database(engine)
    return {"message": "Database seeded"}

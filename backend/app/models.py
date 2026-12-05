"""Pydantic models for API."""
from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime


class ProductCreate(BaseModel):
    name: str
    category: Literal["Laptop", "Phone", "Tablet", "Accessory"]
    grade: Literal["A", "B", "C", "Parts"]
    battery: Optional[int] = None
    price: int = Field(gt=0)
    stock: int = Field(ge=0)
    description: str
    image: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[Literal["Laptop", "Phone", "Tablet", "Accessory"]] = None
    grade: Optional[Literal["A", "B", "C", "Parts"]] = None
    battery: Optional[int] = None
    price: Optional[int] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)
    description: Optional[str] = None
    image: Optional[str] = None


class Product(BaseModel):
    id: int
    name: str
    category: str
    grade: str
    battery: Optional[int]
    price: int
    stock: int
    description: str
    image: Optional[str]


class CustomerInfo(BaseModel):
    name: str
    phone: str
    email: str
    address: str


class OrderItem(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)


class OrderItemResponse(BaseModel):
    product_id: int
    product_name: str
    quantity: int
    unit_price: int


class OrderCreate(BaseModel):
    customer: CustomerInfo
    items: list[OrderItem]


class Order(BaseModel):
    id: int
    order_code: str
    customer: CustomerInfo
    items: list[OrderItemResponse]
    shipping_fee: int
    total: int
    status: Literal["New", "Shipping", "Completed", "Cancelled"]
    created_at: datetime


class OrderStatusUpdate(BaseModel):
    status: Literal["New", "Shipping", "Completed", "Cancelled"]


class AdminOverview(BaseModel):
    revenue: int
    order_count: int
    low_stock_items: list[Product]

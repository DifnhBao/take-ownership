"""Pydantic models for API."""
import re
from pydantic import BaseModel, Field, model_validator, field_validator
from typing import Optional, Literal
from datetime import datetime


class ProductCreate(BaseModel):
    name: str
    category: Literal["Laptop", "Phone", "Tablet", "Accessory"]
    grade: Literal["A", "B", "C", "Parts"]
    battery: Optional[int] = Field(default=None, ge=0, le=100, strict=True)
    price: int = Field(gt=0)
    stock: int = Field(ge=0)
    description: str
    image: Optional[str] = None

    @field_validator("name", "description")
    @classmethod
    def nonblank(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Value must not be blank")
        return value

    @model_validator(mode="after")
    def check_battery(self):
        if self.category == "Accessory":
            if self.battery is not None:
                raise ValueError("Accessories must not have a battery percentage")
        elif self.battery is None:
            raise ValueError("Battery percentage is required for this category")
        return self


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[Literal["Laptop", "Phone", "Tablet", "Accessory"]] = None
    grade: Optional[Literal["A", "B", "C", "Parts"]] = None
    battery: Optional[int] = Field(default=None, ge=0, le=100, strict=True)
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
    items: list[OrderItem] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_order(self):
        for field in ("name", "phone", "email", "address"):
            value = getattr(self.customer, field).strip()
            if not value:
                raise ValueError(f"{field} is required")
            setattr(self.customer, field, value)

        if not re.fullmatch(r"0[0-9]{9}", self.customer.phone):
            raise ValueError("Invalid phone number")

        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", self.customer.email):
            raise ValueError("Invalid email address")

        ids = [item.product_id for item in self.items]
        if len(ids) != len(set(ids)):
            raise ValueError("Duplicate products in order")

        return self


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

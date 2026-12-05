# Execution Plan - Take Ownership Web Shop

## Strategy
- **Level**: Lean (as requested)
- **Units**: 1 unit with 2 parallel streams
- **Time Target**: MVP before 11:00 AM

## Parallel Streams

### Stream 1: Backend
- SQLite + SQLAlchemy Core setup
- FastAPI app with routes
- Seed data loading
- Shipping & stock rules (with pytest tests)
- JSON API endpoints

### Stream 2: Frontend  
- React + Vite setup
- Store pages: Home, Product, Cart, Checkout, Confirmation
- Admin pages: Products, Orders
- Brand-compliant UI components

## Shared API Contract

```
GET    /api/products          - List all products (with filters)
GET    /api/products/:id      - Get single product
POST   /api/products          - Create product
PUT    /api/products/:id      - Update product
DELETE /api/products/:id      - Delete product

GET    /api/orders            - List orders (admin)
GET    /api/orders/:code      - Get order by code (lookup)
POST   /api/orders            - Create order
PUT    /api/orders/:id/status - Update order status
```

## Priority Order
1. Backend core (models, DB, seed) + Frontend home page
2. Cart + Checkout flow
3. Order creation + stock deduction
4. Admin products + orders
5. Tests + polish

## Skipped Stages (per user request)
- User Stories, Solution Design, Work Breakdown
- Functional Design, NFR Design, Infrastructure Design
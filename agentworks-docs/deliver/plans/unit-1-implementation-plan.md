# Implementation Plan - Unit 1: Full Web Shop

## Context
- **Stories**: All 8 success criteria
- **Dependencies**: None (greenfield)
- **Streams**: Backend (Stream 1) + Frontend (Stream 2) in parallel

## Steps

### Backend (Stream 1)
- [x] 1. Setup pyproject.toml, uv.lock at root
- [x] 2. Create backend/app/main.py - FastAPI app
- [x] 3. Create backend/app/db.py - SQLite + SQLAlchemy Core
- [x] 4. Create backend/app/models.py - Product, Order models
- [x] 5. Create backend/app/routes.py - API endpoints (integrated in main.py)
- [x] 6. Create backend/app/rules.py - shipping & stock rules
- [x] 7. Create backend/seed.py - load seed-products.json
- [x] 8. Create backend/tests/test_rules.py - pytest for shipping/stock
- [x] 9. Create root package.json with npm scripts

### Frontend (Stream 2)
- [ ] 1. Setup frontend/ with Vite + React + TypeScript
- [ ] 2. Create frontend/src/api.ts - API client
- [ ] 3. Create frontend/src/components/ - Header, ProductCard, Cart, etc.
- [ ] 4. Create frontend/src/pages/Home.tsx - product grid
- [ ] 5. Create frontend/src/pages/Product.tsx - product details
- [ ] 6. Create frontend/src/pages/Cart.tsx - cart management
- [ ] 7. Create frontend/src/pages/Checkout.tsx - order form
- [ ] 8. Create frontend/src/pages/Confirmation.tsx - order success
- [ ] 9. Create frontend/src/pages/AdminProducts.tsx - product CRUD
- [ ] 10. Create frontend/src/pages/AdminOrders.tsx - order management
- [ ] 11. Setup frontend/tests/ with Vitest
- [ ] 12. Create e2e/ with Playwright test

## API Contract
```
GET    /api/products          # List products ( ?search=&category=&grade= )
GET    /api/products/:id      # Get product
POST   /api/products          # Create product
PUT    /api/products/:id      # Update product
DELETE /api/products/:id      # Delete product
GET    /api/orders            # List orders (admin)
GET    /api/orders/:code      # Lookup order by phone
POST   /api/orders            # Create order
PUT    /api/orders/:id/status # Update status
```

## Execution Order
1. Setup project structure (both streams)
2. Backend: models → DB → rules → routes → seed
3. Frontend: API → components → pages
4. Integration: connect frontend to backend
5. Tests: pytest + Vitest + Playwright
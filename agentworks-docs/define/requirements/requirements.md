# Requirements Document - Take Ownership Web Shop

## Summary
- **Project Type**: New Project - Web Shop (Store + Admin)
- **Scope**: System-wide - full-stack e-commerce application
- **Complexity**: Moderate - two distinct user interfaces with business logic
- **Detail Level**: Lean

## Core Requirements

### Store (Customer-Facing)
1. **Home Page**: Grid of products with photo, name, price, condition grade badge, battery percentage. Search by name (case-insensitive), filter by category and grade. Sold-out devices show "Sold out".
2. **Product Page**: Photo, description, price, condition grade meaning, battery bar, stock, quantity picker, add to cart.
3. **Cart**: Item count in header, quantity changes, line removal, subtotal, shipping, total display.
4. **Checkout**: Customer name, phone, email, address (all required). Confirmation page shows order code and total.

### Admin (Owner-Facing)
1. **Products Management**: Table of products with grade and battery. Add/edit products. Photos from seed/images/ or none.
2. **Orders Management**: Table of orders, newest first. Order code, customer, total, status.

### Data Models
- **Product**: name, category (Laptop/Phone/Tablet/Accessory), condition grade (A/B/C/Parts), battery (0-100), price, stock, description, photo
- **Order**: order code, customer (name, phone, email, address), lines (product, quantity, unit price), shipping fee, total, status (New/Shipping/Completed/Cancelled), created date

### Business Rules
- **Condition Grade**: A (Like new), B (Light wear), C (Visible wear), Parts (For parts) - each with badge color
- **Battery**: 0-100 integer, required for Laptop/Phone/Tablet, none for Accessory
- **Money**: VND, display like `190.000 ₫`
- **Shipping**: Free from 500.000₫ subtotal, otherwise 30.000₫, Total = subtotal + shipping
- **Stock**: Can't buy sold-out or exceed stock. Placing order lowers stock.

### Technical Constraints (Non-Functional)
- Stack: Node.js 22.12+ / TypeScript / React / Vite (frontend), Python 3.12 / uv / FastAPI (backend), SQLite / SQLAlchemy Core
- Commands: npm install, npm run dev, npm run seed, npm test
- No raw SQL, no authentication, no online payment
- Data persists server-side

### Addons Configuration
- **Security Essentials**: Disabled (user specified disable optional addons)
- **Property Testing**: Disabled (user specified disable optional addons)

### Extras (Bonus Features - Optional)
If time permits:
- Sort products by price or battery
- Cart survives browser refresh
- Phone/email validation on checkout (10-digit phone starting with 0, email format)
- Delete product in admin with confirmation
- Order status change in admin (Cancelled returns stock)
- Order lookup by phone number
- Admin overview (revenue, order count, low stock devices)
- One custom feature

## Success Criteria
1. `npm install` + `npm run dev` starts app with 10 sample devices
2. Search, filter by category/grade work correctly
3. End-to-end purchase flow works (cart, checkout, order code, stock decreases)
4. Shipping/total rules enforced; stock limits enforced
5. Admin can add/edit products, changes reflect immediately
6. Data persists; `npm run seed` resets
7. `npm test` passes (includes shipping and stock tests)
8. Interface follows brand (fonts, colors, surfaces)
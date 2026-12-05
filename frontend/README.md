# Take Ownership Frontend

React + TypeScript + Vite storefront for refurbished electronics.

## Structure

```
src/
├── api.ts              API client aligned with API_CONTRACT.md
├── cart.ts             Persistent cart with localStorage
├── utils.ts            Money formatting, shipping, validation
├── components/         Reusable UI components
│   ├── Header.tsx      Navigation with cart count
│   ├── GradeBadge.tsx  Condition grade badges (A/B/C/Parts)
│   └── BatteryBar.tsx  Battery health visualization
├── pages/              Route pages
│   ├── Home.tsx        Product grid with search/filter/sort
│   ├── Product.tsx     Product details with add to cart
│   ├── Cart.tsx        Cart with quantity controls
│   ├── Checkout.tsx    Customer info form with validation
│   ├── Confirmation.tsx Order success with order code
│   ├── OrderLookup.tsx  Track orders by phone
│   ├── AdminProducts.tsx Product management
│   ├── AdminOrders.tsx  Order status management
│   └── AdminOverview.tsx Revenue and low stock
└── tests/              Vitest unit tests

## Features Implemented

### Store (Customer-facing)
- Product grid with photo, name, price, grade badge, battery %
- Search by name (case-insensitive)
- Filter by category and grade
- Sort by price or battery health
- Sold-out overlay on out-of-stock items
- Product detail page with battery bar
- Persistent cart (survives refresh)
- Checkout with validation (phone: 10 digits starting with 0, email format)
- Order confirmation page
- Order lookup by phone number

### Admin
- Products: add, edit, delete with confirmation
- Orders: view all, change status
- Overview: revenue, order count, low stock (≤ 3)

### Design
- Brand colors (Sea Green, Marigold, Coral, Cerulean, Raspberry)
- Instrument Sans typography
- JetBrains Mono for numbers/codes
- Clean, trustworthy, professional aesthetic
- No excessive gradients or borders

## Tests

22 tests covering:
- Shipping calculation (free over 500,000 ₫)
- Cart operations (add, update, remove, stock limits)
- Phone and email validation
- Money formatting
- Component rendering

## Commands

- `npm run dev` - Start dev server (port 5173)
- `npm run build` - Production build
- `npm test` - Run Vitest tests

## Notes

- API base: http://localhost:8000
- Images served from backend at /images/
- All prices in VND
- Product names and descriptions stay Vietnamese
- Interface labels may be English or Vietnamese

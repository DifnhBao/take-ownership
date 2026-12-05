# API Contract - Take Ownership Web Shop

Base URL: `http://localhost:8000`

## Products

### GET /api/products
Query params: `?search=` `&category=` `&grade=`
Response: `Product[]`

### GET /api/products/:id
Response: `Product`

### POST /api/products
Body: `{name, category, grade, battery?, price, stock, description, image?}`
Response: `Product`

### PUT /api/products/:id
Body: `{name?, category?, grade?, battery?, price?, stock?, description?, image?}`
Response: `Product`

### DELETE /api/products/:id
Response: `{message: "Product deleted"}`

## Orders

### POST /api/orders
Body: `{customer: {name, phone, email, address}, items: [{product_id, quantity}]}`
Response: `{order_code, total, items, customer, shipping_fee, status, created_at}`

### GET /api/orders
Query params: `?phone=` (optional)
Response: `Order[]`

### PUT /api/orders/:id/status
Body: `{status: "New"|"Shipping"|"Completed"|"Cancelled"}`
Response: `Order`

### GET /api/admin/overview
Response: `{revenue, order_count, low_stock_items}`

## Types

```typescript
Product {
  id: number
  name: string
  category: "Laptop"|"Phone"|"Tablet"|"Accessory"
  grade: "A"|"B"|"C"|"Parts"
  battery: number|null  // 0-100 or null for Accessory
  price: number         // VND
  stock: number
  description: string
  image: string|null    // URL path
}

Order {
  id: number
  order_code: string    // Generated unique code
  customer: {name, phone, email, address}
  items: [{product_id, quantity, unit_price}]
  shipping_fee: number  // 30000 or 0
  total: number        // subtotal + shipping
  status: "New"|"Shipping"|"Completed"|"Cancelled"
  created_at: string   // ISO timestamp
}
```

## Images
Backend serves images from `seed/images/` at `/images/{filename}`

## Errors
- 400: Bad request (validation, insufficient stock)
- 404: Not found
- 500: Server error
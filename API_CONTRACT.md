# API Contract — Take Ownership

Base URL: `http://localhost:8000`. Interactive OpenAPI: `/docs`.

| Method | Endpoint | Request / response |
|---|---|---|
| GET | `/api/products` | Optional `search`, `category`, `grade`; Product[] |
| GET | `/api/products/{product_id}` | Product |
| POST | `/api/products` | ProductCreate → Product |
| PUT | `/api/products/{product_id}` | Partial ProductCreate → Product |
| DELETE | `/api/products/{product_id}` | Deletion message |
| POST | `/api/orders` | Customer + items → Order |
| GET | `/api/orders` | Optional `phone`; Order[], newest first |
| PUT | `/api/orders/{order_id}/status` | `{status}` → Order |
| GET | `/api/admin/overview` | `{revenue, order_count, low_stock_items}` |
| POST | `/api/admin/seed` | Test-only reset; requires test environment and isolated test database |

## Types and rules

```ts
interface Product {
  id: string; // canonical d01, d02, ...; legacy numeric inputs accepted
  name: string;
  category: 'Laptop' | 'Phone' | 'Tablet' | 'Accessory';
  grade: 'A' | 'B' | 'C' | 'Parts';
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null; // images/<existing seed filename>
}
type ProductCreate = Omit<Product, 'id'>;
interface Customer { name: string; phone: string; email: string; address: string; }
interface OrderItemInput { product_id: string | number; quantity: number; }
interface OrderItem { product_id: string; product_name: string; quantity: number; unit_price: number; }
interface Order {
  id: number;
  order_code: string;
  customer: Customer;
  items: OrderItem[];
  shipping_fee: number;
  total: number;
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled';
  created_at: string;
}
```

- Battery is a required integer 0–100 for laptops, phones and tablets; accessories have no battery percentage.
- Images are optional and limited to existing seed images. Static files are served at `/images/{filename}`.
- Shipping: free for subtotal ≥ 500,000 VND; otherwise 30,000 VND. Total is calculated server-side.
- Orders require all four customer fields, valid phone/email and at least one line. Duplicate product lines and insufficient inventory are rejected. Successful orders decrement stock.
- Cancelled orders restore stock once and cannot be reopened.
- Overview revenue includes shipping and excludes cancelled orders; order count includes all orders; low stock is ≤ 3.
- Errors: 400 business rule rejection; 403 protected test reset; 404 missing record; 409 conflicting status update; 422 invalid input; 500 unexpected server failure. FastAPI validation errors use `detail`.

SQLite retains numeric internal product keys while public API product identifiers use canonical strings, preserving existing data.

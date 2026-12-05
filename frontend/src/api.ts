const API_BASE = 'http://localhost:8000';

export type Category = 'Laptop' | 'Phone' | 'Tablet' | 'Accessory';
export type Grade = 'A' | 'B' | 'C' | 'Parts';
export type OrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled';

export interface Product {
  id: string;
  name: string;
  category: Category;
  grade: Grade;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
}

export interface OrderItem {
  product_id: string;
  product_name?: string;
  quantity: number;
  unit_price?: number;
}

export interface Customer {
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface Order {
  id: number;
  order_code: string;
  customer: Customer;
  items: OrderItem[];
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
}

export interface AdminOverview {
  revenue: number;
  order_count: number;
  low_stock_items: Product[];
}

export const api = {
  async getProducts(search = '', category = '', grade = ''): Promise<Product[]> {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (grade) params.set('grade', grade);
    const query = params.toString();
    const res = await fetch(`${API_BASE}/api/products${query ? '?' + query : ''}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  async getProduct(id: string): Promise<Product> {
    const res = await fetch(`${API_BASE}/api/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return res.json();
  },

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const res = await fetch(`${API_BASE}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) throw new Error('Failed to create product');
    return res.json();
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update product');
    return res.json();
  },

  async deleteProduct(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/products/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete product');
  },

  async createOrder(customer: Customer, items: OrderItem[]): Promise<Order> {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, items }),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: 'Failed to create order' }));
      throw new Error(error.message || 'Failed to create order');
    }
    return res.json();
  },

  async getOrders(phone = ''): Promise<Order[]> {
    const params = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    const res = await fetch(`${API_BASE}/api/orders${params}`);
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
    const res = await fetch(`${API_BASE}/api/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update order status');
    return res.json();
  },

  async getAdminOverview(): Promise<AdminOverview> {
    const res = await fetch(`${API_BASE}/api/admin/overview`);
    if (!res.ok) throw new Error('Failed to fetch overview');
    return res.json();
  },
};

export interface CartItem {
  product_id: string;
  quantity: number;
  name: string;
  price: number;
  image: string | null;
  stock: number;
}

const CART_KEY = 'take_ownership_cart';

export function getCart(): CartItem[] {
  const stored = localStorage.getItem(CART_KEY);
  if (!stored) return [];
  try {
    const items = JSON.parse(stored) as CartItem[];
    if (!Array.isArray(items)) return [];
    return items.map(item => ({ ...item, product_id: typeof item.product_id === 'number' ? `d${String(item.product_id).padStart(2, '0')}` : item.product_id }));
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1): void {
  const cart = getCart();
  const existing = cart.find((i) => i.product_id === item.product_id);
  
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, item.stock);
  } else {
    cart.push({ ...item, quantity: Math.min(quantity, item.stock) });
  }
  
  saveCart(cart);
  window.dispatchEvent(new Event('cart-updated'));
}

export function updateCartQuantity(product_id: string, quantity: number): void {
  const cart = getCart();
  const item = cart.find((i) => i.product_id === product_id);
  
  if (item) {
    if (quantity <= 0) {
      removeFromCart(product_id);
    } else {
      item.quantity = Math.min(quantity, item.stock);
      saveCart(cart);
      window.dispatchEvent(new Event('cart-updated'));
    }
  }
}

export function removeFromCart(product_id: string): void {
  const cart = getCart().filter((i) => i.product_id !== product_id);
  saveCart(cart);
  window.dispatchEvent(new Event('cart-updated'));
}

export function clearCart(): void {
  saveCart([]);
  window.dispatchEvent(new Event('cart-updated'));
}

export function getCartTotal(): number {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function getCartCount(): number {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

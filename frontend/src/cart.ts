export interface CartItem {
  product_id: number;
  quantity: number;
  name: string;
  price: number;
  image: string | null;
  stock: number;
}

const CART_KEY = 'take_ownership_cart';

export function getCart(): CartItem[] {
  const stored = localStorage.getItem(CART_KEY);
  return stored ? JSON.parse(stored) : [];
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

export function updateCartQuantity(product_id: number, quantity: number): void {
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

export function removeFromCart(product_id: number): void {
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

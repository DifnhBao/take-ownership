import { describe, it, expect, beforeEach } from 'vitest';
import { 
  getCart, 
  addToCart, 
  updateCartQuantity, 
  removeFromCart, 
  clearCart,
  getCartTotal,
  getCartCount,
} from '../cart';

beforeEach(() => {
  clearCart();
});

describe('cart operations', () => {
  it('starts empty', () => {
    expect(getCart()).toEqual([]);
    expect(getCartCount()).toBe(0);
  });

  it('adds items to cart', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test Product',
      price: 100000,
      image: null,
      stock: 10,
    }, 2);

    const cart = getCart();
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(2);
    expect(getCartCount()).toBe(2);
  });

  it('increases quantity for existing item', () => {
    const item = {
      product_id: 'd01',
      name: 'Test',
      price: 100000,
      image: null,
      stock: 10,
    };

    addToCart(item, 1);
    addToCart(item, 2);

    const cart = getCart();
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(3);
  });

  it('respects stock limit when adding', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test',
      price: 100000,
      image: null,
      stock: 5,
    }, 10);

    const cart = getCart();
    expect(cart[0].quantity).toBe(5);
  });

  it('updates quantity', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test',
      price: 100000,
      image: null,
      stock: 10,
    }, 2);

    updateCartQuantity('d01', 5);
    expect(getCart()[0].quantity).toBe(5);
  });

  it('removes item when quantity is 0', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test',
      price: 100000,
      image: null,
      stock: 10,
    }, 2);

    updateCartQuantity('d01', 0);
    expect(getCart()).toHaveLength(0);
  });

  it('removes item from cart', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test',
      price: 100000,
      image: null,
      stock: 10,
    });

    removeFromCart('d01');
    expect(getCart()).toHaveLength(0);
  });

  it('calculates cart total', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test 1',
      price: 100000,
      image: null,
      stock: 10,
    }, 2);

    addToCart({
      product_id: 'd02',
      name: 'Test 2',
      price: 50000,
      image: null,
      stock: 10,
    }, 1);

    expect(getCartTotal()).toBe(250000);
  });

  it('clears cart', () => {
    addToCart({
      product_id: 'd01',
      name: 'Test',
      price: 100000,
      image: null,
      stock: 10,
    });

    clearCart();
    expect(getCart()).toHaveLength(0);
  });
});

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartQuantity, removeFromCart, type CartItem } from '../cart';
import { formatMoney, calculateShipping, calculateTotal } from '../utils';
import './Cart.css';

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartItem[]>(getCart());

  useEffect(() => {
    const updateCart = () => setCart(getCart());
    window.addEventListener('cart-updated', updateCart);
    return () => window.removeEventListener('cart-updated', updateCart);
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const total = calculateTotal(subtotal);

  if (cart.length === 0) {
    return (
      <div className="page cart-page">
        <div className="container">
          <h1>Your Cart</h1>
          <div className="panel empty-cart">
            <p>Your cart is empty</p>
            <button className="primary" onClick={() => navigate('/')}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page cart-page">
      <div className="container">
        <h1>Your Cart</h1>
        
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => {
              const imageUrl = item.image ? '/' + item.image : '';
              return (
                <div key={item.product_id} className="cart-item panel" data-testid="cart-item">
                  <div className="cart-item-image">
                    {imageUrl ? (
                      <img src={imageUrl} alt={item.name} />
                    ) : (
                      <div className="cart-image-placeholder">No Image</div>
                    )}
                  </div>
                  
                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p className="cart-item-price mono">{formatMoney(item.price)}</p>
                  </div>
                  
                  <div className="cart-item-controls">
                    <div className="quantity-controls">
                      <button 
                        className="outline"
                        onClick={() => updateCartQuantity(item.product_id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={item.stock}
                        value={item.quantity}
                        onChange={(e) => updateCartQuantity(item.product_id, parseInt(e.target.value) || 1)}
                        className="quantity-input mono"
                      />
                      <button 
                        className="outline"
                        onClick={() => updateCartQuantity(item.product_id, Math.min(item.stock, item.quantity + 1))}
                      >
                        +
                      </button>
                    </div>
                    
                    <button 
                      className="alert"
                      onClick={() => removeFromCart(item.product_id)}
                    >
                      Remove
                    </button>
                  </div>
                  
                  <div className="cart-item-total mono">
                    {formatMoney(item.price * item.quantity)}
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="cart-summary panel">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{formatMoney(subtotal)}</span>
            </div>
            
            <div className="summary-row">
              <span>Shipping</span>
              <span className="mono">{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
            </div>
            
            {subtotal >= 500000 && (
              <p className="free-shipping-note">Free shipping on orders over 500.000 ₫</p>
            )}
            
            <div className="summary-row summary-total">
              <span>Total</span>
              <span className="mono">{formatMoney(total)}</span>
            </div>
            
            <button className="primary" data-testid="checkout-button" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

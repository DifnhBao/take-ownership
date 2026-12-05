import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, type OrderItem } from '../api';
import { getCart, clearCart } from '../cart';
import { formatMoney, calculateShipping, calculateTotal, validatePhone, validateEmail } from '../utils';
import './Checkout.css';

export default function Checkout() {
  const navigate = useNavigate();
  const [cart] = useState(getCart);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const total = calculateTotal(subtotal);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!validatePhone(phone)) {
      newErrors.phone = 'Phone must be 10 digits starting with 0';
    }
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!address.trim()) newErrors.address = 'Address is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const items: OrderItem[] = cart.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      }));

      const order = await api.createOrder(
        { name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim() },
        items
      );

      clearCart();
      navigate('/confirmation', { state: { order }, replace: true });
    } catch (error: any) {
      alert(error.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page checkout-page">
      <div className="container">
        <h1>Checkout</h1>
        
        <div className="checkout-layout">
          <form className="checkout-form panel" onSubmit={handleSubmit}>
            <h2>Customer Information</h2>
            
            <div className="form-field">
              <label htmlFor="name">Name *</label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone *</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={errors.phone ? 'error' : ''}
                placeholder="0901234567"
              />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={errors.email ? 'error' : ''}
                placeholder="name@example.com"
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="address">Address *</label>
              <textarea
                id="address"
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={errors.address ? 'error' : ''}
                rows={3}
              />
              {errors.address && <span className="error-text">{errors.address}</span>}
            </div>

            <button type="submit" className="primary" data-testid="place-order" disabled={submitting}>
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>

          <div className="order-summary panel">
            <h2>Order Summary</h2>
            
            <div className="summary-items">
              {cart.map((item) => (
                <div key={item.product_id} className="summary-item">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="mono">{formatMoney(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{formatMoney(subtotal)}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span className="mono">{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
            </div>

            <div className="summary-row summary-total">
              <span>Total</span>
              <span className="mono">{formatMoney(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

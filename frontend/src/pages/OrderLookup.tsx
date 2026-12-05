import { useState } from 'react';
import { api, type Order } from '../api';
import { formatMoney, STATUS_LABELS, validatePhone } from '../utils';
import './OrderLookup.css';

export default function OrderLookup() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    
    if (!phone.trim()) {
      setError('Phone number is required');
      return;
    }
    
    if (!validatePhone(phone)) {
      setError('Phone must be 10 digits starting with 0');
      return;
    }

    setLoading(true);
    try {
      const data = await api.getOrders(phone);
      setOrders(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      setSearched(true);
    } catch (error) {
      console.error('Failed to search orders:', error);
      setError('Failed to search orders');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page order-lookup-page">
      <div className="container">
        <div className="lookup-panel panel">
          <h1>Track Your Orders</h1>
          <p>Enter your phone number to view your order history</p>
          
          <form onSubmit={handleSearch} className="lookup-form">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0901234567"
              className={error ? 'error' : ''}
            />
            {error && <span className="error-text">{error}</span>}
            <button type="submit" className="primary" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {searched && (
            <div className="orders-result">
              {orders.length === 0 ? (
                <p className="no-results">No orders found for this phone number</p>
              ) : (
                <div className="orders-list">
                  <h2>Your Orders ({orders.length})</h2>
                  {orders.map((order) => (
                    <div key={order.id} className="order-item">
                      <div className="order-header">
                        <span className="mono order-code">{order.order_code}</span>
                        <span className={`status-badge status-${order.status.toLowerCase()}`}>
                          {STATUS_LABELS[order.status]}
                        </span>
                      </div>
                      <div className="order-details">
                        <p className="order-date">
                          {new Date(order.created_at).toLocaleDateString('vi-VN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                        <p className="order-total mono">{formatMoney(order.total)}</p>
                      </div>
                      <div className="order-items">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="order-item-row">
                            <span>{item.product_name || item.product_id} × {item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

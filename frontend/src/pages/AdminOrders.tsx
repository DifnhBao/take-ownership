import { useState, useEffect } from 'react';
import { api, type Order, type OrderStatus } from '../api';
import { formatMoney, STATUS_LABELS } from '../utils';
import './AdminOrders.css';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: number, status: OrderStatus) {
    try {
      await api.updateOrderStatus(id, status);
      await loadOrders();
    } catch (error: any) {
      alert(error.message || 'Failed to update status');
    }
  }

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>;

  return (
    <div className="page admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Manage Orders</h1>
          <div className="admin-nav">
            <a href="/admin/products">Products</a>
            <a href="/admin/orders" className="active">Orders</a>
            <a href="/admin/overview">Overview</a>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="panel">
            <p className="no-results">No orders yet</p>
          </div>
        ) : (
          <div className="orders-table panel">
            <table>
              <thead>
                <tr>
                  <th>Order Code</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="mono">{order.order_code}</td>
                    <td>{order.customer.name}</td>
                    <td className="mono">{order.customer.phone}</td>
                    <td className="mono">{formatMoney(order.total)}</td>
                    <td>
                      <span className={`status-badge status-${order.status.toLowerCase()}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td>{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                    <td className="actions">
                      <select
                        value={order.status}
                        disabled={order.status === 'Cancelled'}
                        onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                      >
                        {Object.entries(STATUS_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

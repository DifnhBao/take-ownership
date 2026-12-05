import { useState, useEffect } from 'react';
import { api, type AdminOverview as OverviewData } from '../api';
import { formatMoney } from '../utils';
import './AdminOverview.css';

export default function AdminOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOverview();
  }, []);

  async function loadOverview() {
    setLoading(true);
    try {
      const overview = await api.getAdminOverview();
      setData(overview);
    } catch (error) {
      console.error('Failed to load overview:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>;
  if (!data) return <div className="page"><p className="loading">Failed to load overview</p></div>;

  return (
    <div className="page admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Overview</h1>
          <div className="admin-nav">
            <a href="/admin/products">Products</a>
            <a href="/admin/orders">Orders</a>
            <a href="/admin/overview" className="active">Overview</a>
          </div>
        </div>

        <div className="overview-grid">
          <div className="overview-card panel">
            <h2>Revenue</h2>
            <p className="metric mono">{formatMoney(data.revenue)}</p>
            <span className="metric-label">Total from non-cancelled orders</span>
          </div>

          <div className="overview-card panel">
            <h2>Orders</h2>
            <p className="metric mono">{data.order_count}</p>
            <span className="metric-label">Total orders placed</span>
          </div>

          <div className="overview-card panel">
            <h2>Low Stock</h2>
            <p className="metric mono">{data.low_stock_items.length}</p>
            <span className="metric-label">Items with stock ≤ 3</span>
          </div>
        </div>

        {data.low_stock_items.length > 0 && (
          <div className="low-stock-section panel">
            <h2>Low Stock Items</h2>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {data.low_stock_items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td className="mono">{item.stock}</td>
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

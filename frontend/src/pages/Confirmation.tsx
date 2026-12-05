import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { Order } from '../api';
import { formatMoney } from '../utils';
import './Confirmation.css';

export default function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order as Order | undefined;

  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="page confirmation-page">
      <div className="container">
        <div className="confirmation-panel panel">
          <div className="success-icon">✓</div>
          <h1>Order Placed Successfully</h1>
          
          <div className="order-code">
            <span>Order Code</span>
            <span className="mono code-value" data-testid="order-code">{order.order_code}</span>
          </div>

          <div className="order-total">
            <span>Total</span>
            <span className="mono total-value" data-testid="order-total">{formatMoney(order.total)}</span>
          </div>

          <p className="confirmation-message">
            Thank you for your order. We will contact you at <strong>{order.customer.phone}</strong> to confirm delivery.
          </p>

          <button className="primary" onClick={() => navigate('/')}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

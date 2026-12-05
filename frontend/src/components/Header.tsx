import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getCartCount } from '../cart';
import './Header.css';

export default function Header() {
  const [cartCount, setCartCount] = useState(getCartCount());

  useEffect(() => {
    const updateCount = () => setCartCount(getCartCount());
    window.addEventListener('cart-updated', updateCount);
    return () => window.removeEventListener('cart-updated', updateCount);
  }, []);

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <h1>Take Ownership</h1>
          </Link>
          <nav>
            <Link to="/">Store</Link>
            <Link to="/orders">Track Order</Link>
            <Link to="/cart" className="cart-link" data-testid="cart-link">
              Cart {cartCount > 0 && <span className="cart-badge mono" data-testid="cart-count">{cartCount}</span>}
            </Link>
            <Link to="/admin/products">Admin</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import type { Product } from '../api';
import { formatMoney } from '../utils';
import GradeBadge from './GradeBadge';
import './ProductCard.css';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const isSoldOut = product.stock === 0;
  const imageUrl = product.image ? '/' + product.image : '';

  return (
    <Link to={`/product/${product.id}`} className="product-card" data-testid="product-card">
      <div className="product-image">
        {imageUrl ? (
          <img src={imageUrl} alt={product.name} />
        ) : (
          <div className="product-image-placeholder">No Image</div>
        )}
        {isSoldOut && <div className="sold-out-overlay">Sold out</div>}
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <div className="product-meta">
          <GradeBadge grade={product.grade} />
          {product.battery !== null && (
            <span className="battery-text mono">{product.battery}%</span>
          )}
        </div>
        <p className="product-price mono">{formatMoney(product.price)}</p>
      </div>
    </Link>
  );
}

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, type Product as ProductType } from '../api';
import { formatMoney } from '../utils';
import { addToCart } from '../cart';
import GradeBadge from '../components/GradeBadge';
import BatteryBar from '../components/BatteryBar';
import './Product.css';

export default function Product() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductType | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadProduct(parseInt(id));
    }
  }, [id]);

  async function loadProduct(productId: number) {
    try {
      const data = await api.getProduct(productId);
      setProduct(data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleAddToCart() {
    if (!product) return;
    addToCart(
      {
        product_id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
      },
      quantity
    );
    navigate('/cart');
  }

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>;
  if (!product) return <div className="page"><p className="loading">Product not found</p></div>;

  const isSoldOut = product.stock === 0;
  const imageUrl = product.image ? '/' + product.image : '';

  return (
    <div className="page product-page">
      <div className="container">
        <div className="product-detail panel">
          <div className="product-image-large">
            {imageUrl ? (
              <img src={imageUrl} alt={product.name} />
            ) : (
              <div className="product-image-placeholder">No Image</div>
            )}
          </div>
          
          <div className="product-details">
            <h1 data-testid="product-name">{product.name}</h1>
            
            <div className="product-price-large mono">{formatMoney(product.price)}</div>
            
            <div className="product-attributes">
              <div className="attribute">
                <label>Condition</label>
                <GradeBadge grade={product.grade} showLabel />
              </div>
              
              {product.battery !== null && (
                <div className="attribute">
                  <label>Battery Health</label>
                  <BatteryBar percentage={product.battery} />
                </div>
              )}
              
              <div className="attribute">
                <label>Stock</label>
                <span className="mono">{product.stock} {product.stock === 1 ? 'unit' : 'units'}</span>
              </div>
            </div>

            <p className="product-description">{product.description}</p>

            {!isSoldOut && (
              <div className="add-to-cart-section">
                <label>Quantity</label>
                <div className="quantity-controls">
                  <button 
                    className="outline"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="quantity-input mono"
                  />
                  <button 
                    className="outline"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  >
                    +
                  </button>
                </div>
                <button className="primary add-to-cart-button" onClick={handleAddToCart} data-testid="add-to-cart">
                  Add to Cart
                </button>
              </div>
            )}

            {isSoldOut && (
              <div className="sold-out-message">
                <p>This product is sold out</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

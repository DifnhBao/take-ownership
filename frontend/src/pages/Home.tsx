import { useState, useEffect } from 'react';
import { api, type Product, type Category, type Grade } from '../api';
import ProductCard from '../components/ProductCard';
import { CATEGORY_LABELS, GRADE_LABELS } from '../utils';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [grade, setGrade] = useState<Grade | ''>('');
  const [sortBy, setSortBy] = useState<'none' | 'price' | 'battery'>('none');

  useEffect(() => {
    loadProducts();
  }, [search, category, grade]);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await api.getProducts(search, category, grade);
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  }

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'battery') {
      if (a.battery === null) return 1;
      if (b.battery === null) return -1;
      return b.battery - a.battery;
    }
    return 0;
  });

  return (
    <div className="page home-page">
      <div className="container">
        <div className="filters panel">
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          
          <select value={category} onChange={(e) => setCategory(e.target.value as Category | '')}>
            <option value="">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>

          <select value={grade} onChange={(e) => setGrade(e.target.value as Grade | '')}>
            <option value="">All Grades</option>
            {Object.entries(GRADE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{key} - {label}</option>
            ))}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="none">Sort by</option>
            <option value="price">Price (Low to High)</option>
            <option value="battery">Battery (High to Low)</option>
          </select>
        </div>

        {loading ? (
          <p className="loading">Loading products...</p>
        ) : sortedProducts.length === 0 ? (
          <p className="no-results">No products found</p>
        ) : (
          <div className="product-grid">
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

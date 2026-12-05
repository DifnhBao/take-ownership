import { useState, useEffect } from 'react';
import { api, type Product, type Category, type Grade } from '../api';
import ProductCard from '../components/ProductCard';
import DeviceCompare from '../components/DeviceCompare';
import { CATEGORY_LABELS, GRADE_LABELS } from '../utils';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [grade, setGrade] = useState<Grade | ''>('');
  const [sortBy, setSortBy] = useState<'none' | 'price' | 'battery'>('none');

  const [selected, setSelected] = useState<Product[]>([]);
  const [error, setError] = useState('');

  function toggleCompare(product: Product) {
    setSelected(previous => previous.some(item => item.id === product.id)
      ? previous.filter(item => item.id !== product.id)
      : previous.length < 3 ? [...previous, product] : previous);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.getProducts(search, category, grade)
      .then(data => { if (active) setProducts(data); })
      .catch(() => { if (active) { setProducts([]); setError('Unable to load products. Please check the connection.'); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, grade]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'battery') {
      if (a.battery === null && b.battery === null) return 0;
      if (a.battery === null) return 1;
      if (b.battery === null) return -1;
      return b.battery - a.battery;
    }
    return 0;
  });

  return (
    <div className="page home-page">
      <div className="container">
        <section className="store-hero" aria-labelledby="store-heading">
          <div>
            <p className="store-eyebrow">TAKE OWNERSHIP / REFURBISHED TECH</p>
            <h1 id="store-heading">Find your next device.</h1>
            <p className="store-tagline">Know the condition. Check the battery. Choose with confidence.</p>
          </div>
          <div className="store-promise">
            <span>Transparent condition grades</span>
            <span>Visible battery health</span>
            <span>Free shipping from 500,000 VND</span>
          </div>
        </section>
        <div className="filters panel">
          <input
            type="text"
            aria-label="Search by name"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          
          <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value as Category | '')}>
            <option value="">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>

          <select aria-label="Condition grade" value={grade} onChange={(e) => setGrade(e.target.value as Grade | '')}>
            <option value="">All Grades</option>
            {Object.entries(GRADE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{key} - {label}</option>
            ))}
          </select>

          <select aria-label="Sort products" value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <option value="none">Sort by</option>
            <option value="price">Price (Low to High)</option>
            <option value="battery">Battery (High to Low)</option>
          </select>
        </div>

        <div className="store-results-bar">
          <p role="status">{loading ? 'Loading devices...' : `${sortedProducts.length} devices found`}</p>
          <button type="button" className="store-reset" onClick={() => {
            setSearch(''); setCategory(''); setGrade(''); setSortBy('none');
          }}>Reset filters</button>
        </div>
        <DeviceCompare products={selected} onRemove={id => setSelected(previous => previous.filter(item => item.id !== id))} onClear={() => setSelected([])} />
        {error ? <p className="panel" role="alert">{error}</p> : loading ? (
          <p className="loading">Loading products...</p>
        ) : sortedProducts.length === 0 ? (
          <p className="no-results">No products found</p>
        ) : (
          <div className="product-grid">
            {sortedProducts.map((product) => (
              <div className="compare-card-wrapper" key={product.id}>
                <ProductCard product={product} />
                <button type="button" className="compare-select" data-testid="compare-select"
                  aria-label={`Compare ${product.name}`}
                  aria-pressed={selected.some(item => item.id === product.id)}
                  disabled={selected.length >= 3 && !selected.some(item => item.id === product.id)}
                  onClick={() => toggleCompare(product)}>
                  {selected.some(item => item.id === product.id) ? 'Selected for comparison' : 'Compare device'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

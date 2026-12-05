import { Link } from 'react-router-dom';
import type { Product } from '../api';
import { formatMoney, GRADE_LABELS } from '../utils';

interface Props {
  products: Product[];
  onRemove: (id: Product['id']) => void;
  onClear: () => void;
}

export default function DeviceCompare({ products, onRemove, onClear }: Props) {
  return (
    <section className="device-compare panel" aria-labelledby="compare-heading">
      <div className="compare-heading-row">
        <div>
          <h2 id="compare-heading">Compare devices <span className="mono">{products.length}/3</span></h2>
          <p>Select up to three devices to compare price, condition, battery and stock.</p>
        </div>
        {products.length > 0 && <button type="button" className="store-reset" onClick={onClear}>Clear comparison</button>}
      </div>
      {products.length > 0 && <div className="compare-table-scroll">
        <table className="compare-table" data-testid="compare-table">
          <thead><tr><th scope="col">Specification</th>{products.map(product => <th scope="col" key={product.id}>
            <Link to={`/product/${product.id}`}>{product.name}</Link>
            <button type="button" className="store-reset compare-remove" aria-label={`Remove ${product.name} from comparison`} onClick={() => onRemove(product.id)}>Remove</button>
          </th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Price</th>{products.map(product => <td className="mono" key={product.id}>{formatMoney(product.price)}</td>)}</tr>
            <tr><th scope="row">Category</th>{products.map(product => <td key={product.id}>{product.category}</td>)}</tr>
            <tr><th scope="row">Condition</th>{products.map(product => <td key={product.id}>{product.grade} - {GRADE_LABELS[product.grade]}</td>)}</tr>
            <tr><th scope="row">Battery</th>{products.map(product => <td className="mono" key={product.id}>{product.battery === null ? 'Not applicable' : `${product.battery}%`}</td>)}</tr>
            <tr><th scope="row">Availability</th>{products.map(product => <td key={product.id}>{product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}</td>)}</tr>
          </tbody>
        </table>
      </div>}
    </section>
  );
}

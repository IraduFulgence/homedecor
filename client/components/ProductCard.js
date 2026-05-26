import Link from 'next/link';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <div className="card product-card">
      <Link href={`/shop/${product._id}`}>
        <img src={product.imageUrl} alt={product.title} className="card-img" />
        {product.comparePrice && <span className="badge-sale">Sale</span>}
        {product.isFeatured && <span className="badge-featured">Featured</span>}
      </Link>
      <div className="card-body">
        <p className="card-category">{product.category}</p>
        <Link href={`/shop/${product._id}`}>
          <h3 className="card-title">{product.title}</h3>
        </Link>
        <p className="card-desc">{product.description.slice(0, 80)}…</p>
        <div className="card-footer">
          <div className="price-group">
            <span className="price">${product.price.toFixed(2)}</span>
            {product.comparePrice && (
              <span className="compare-price">${product.comparePrice.toFixed(2)}</span>
            )}
          </div>
          {product.stock > 0 ? (
            <button className="btn-add-cart" onClick={() => addItem(product)}>
              Add to Cart
            </button>
          ) : (
            <span className="out-of-stock">Out of stock</span>
          )}
        </div>
      </div>
    </div>
  );
}

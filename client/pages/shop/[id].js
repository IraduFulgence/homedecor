import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { useCart } from '../../context/CartContext';
import { api } from '../../lib/api';

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/api/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch(() => router.push('/shop'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <Layout><div className="loading-page"><p>Loading…</p></div></Layout>;
  if (!product) return null;

  return (
    <Layout>
      <div className="product-detail-page">
        <nav className="breadcrumb">
          <Link href="/shop">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`}>{product.category}</Link>
          <span>/</span>
          <span>{product.title}</span>
        </nav>

        <div className="product-detail-grid">
          <div className="product-images">
            <img src={product.imageUrl} alt={product.title} className="product-main-img" />
            {product.images?.length > 0 && (
              <div className="product-thumbs">
                {product.images.map((img, i) => (
                  <img key={i} src={img} alt={`${product.title} ${i + 1}`} />
                ))}
              </div>
            )}
          </div>

          <div className="product-info">
            <p className="product-category">{product.category}</p>
            <h1>{product.title}</h1>
            <div className="product-price-row">
              <span className="product-price">${product.price.toFixed(2)}</span>
              {product.comparePrice && (
                <span className="product-compare">${product.comparePrice.toFixed(2)}</span>
              )}
              {product.comparePrice && (
                <span className="discount-pct">
                  {Math.round((1 - product.price / product.comparePrice) * 100)}% off
                </span>
              )}
            </div>

            {product.rating > 0 && (
              <div className="product-rating">
                {'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}
                <span>({product.numReviews} reviews)</span>
              </div>
            )}

            <p className="product-description">{product.description}</p>

            {product.tags?.length > 0 && (
              <div className="product-tags">
                {product.tags.map((t) => <span key={t} className="tag">{t}</span>)}
              </div>
            )}

            <div className="product-stock">
              {product.stock > 0 ? (
                <span className="in-stock">✓ In stock ({product.stock} available)</span>
              ) : (
                <span className="no-stock">✗ Out of stock</span>
              )}
            </div>

            {product.stock > 0 && (
              <div className="add-to-cart-row">
                <div className="qty-picker">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
                </div>
                <button className={`btn-add-cart-lg ${added ? 'added' : ''}`} onClick={handleAdd}>
                  {added ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

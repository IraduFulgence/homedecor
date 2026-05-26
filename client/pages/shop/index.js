import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import ProductCard from '../../components/ProductCard';
import { api } from '../../lib/api';

const CATEGORIES = ['all', 'furniture', 'art', 'lighting', 'textiles', 'plants', 'accessories', 'decor'];
const SORTS = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' }
];

export default function Shop() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('createdAt');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (router.query.category) setCategory(router.query.category);
  }, [router.query.category]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 12, sort });
    if (category !== 'all') params.set('category', category);
    if (search) params.set('search', search);

    api.get(`/api/products?${params}`)
      .then((r) => {
        setProducts(r.data.products || []);
        setTotal(r.data.total || 0);
        setPages(r.data.pages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, sort, search, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  return (
    <Layout>
      <div className="shop-page">
        <div className="shop-header">
          <div>
            <h1>Shop Decor</h1>
            <p>{total} products available</p>
          </div>
          <form onSubmit={handleSearch} className="search-form">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products…"
              className="search-input"
            />
          </form>
        </div>
        <div className="shop-filters">
          <div className="category-tabs">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => { setCategory(c); setPage(1); }}
                className={`cat-tab ${category === c ? 'active' : ''}`}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="sort-select">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="loading-grid">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p>No products found.</p>
            <button onClick={() => { setCategory('all'); setSearch(''); }} className="btn-primary-sm">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-4">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
            <span>Page {page} of {pages}</span>
            <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next →</button>
          </div>
        )}
      </div>
    </Layout>
  );
}

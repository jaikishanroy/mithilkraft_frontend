import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { collectionItems } from '../data/products';
import { fetchProducts } from '../services/productsService';

const PAGE_SIZE = 4;

export default function CollectionsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      setLoading(true);
      const response = await fetchProducts();
debugger
      if (isMounted) {
        setProducts(response);
        setVisibleCount(PAGE_SIZE);
        setLoading(false);
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleProducts = useMemo(() => products.slice(0, visibleCount), [products, visibleCount]);
  const hasMoreProducts = visibleCount < products.length;

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main">
        <section className="page-hero">
          <div className="container small-container">
            <p className="text-label">Curated Collections</p>
            <h1 className="heading-display">Elegant pieces for every moment.</h1>
          </div>
        </section>

        <section className="collections-page">
          <div className="container">
            <div className="collections-grid">
              {collectionItems.map((item) => (
                <div className="collection-item" key={item.name}>
                  <div className="collection-image">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="collection-overlay">
                    <h3 className="collection-name">{item.name}</h3>
                    <p className="collection-count">{item.count}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="product-showcase">
          <div className="container">
            <div className="section-header">
              <div className="section-header-left">
                <h2 className="heading-display section-title">Featured pieces</h2>
                <p className="text-body section-subtitle">Handcrafted in small batches with timeless appeal.</p>
              </div>
            </div>

            {loading ? (
              <div className="container small-container">
                <p className="text-body">Loading products...</p>
              </div>
            ) : (
              <>
                <div className="collections-grid products-grid">
                  {visibleProducts.map((product) => (
                    <article className="product-card" key={product.id || product.name}>
                      <div className="collection-image product-card-image">
                        <img src={product.cat_image} alt={product.name} />
                      </div>
                      <div className="product-card-body">
                        <p className="product-tag">{product.category || 'Collection'}</p>
                        <h3>{product.name}</h3>
                        <p className="product-price">{product.price}</p>
                        <Link to={`/products/${product.id}`} className="btn-text">
                          View Product
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMoreProducts && (
                  <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                    <button
                      type="button"
                      className="btn-text"
                      onClick={() => setVisibleCount((currentCount) => currentCount + PAGE_SIZE)}
                    >
                      Load More
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

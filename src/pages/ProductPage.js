import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ProductEnquiryModal from '../components/ProductEnquiryModal';
import ProductImageGallery from '../components/ProductImageGallery';
import ProductInformation from '../components/ProductInformation';
import { fetchProductById, fetchProducts } from '../services/productsService';
import { getCraftAttributes, getProductAttributes } from '../utils/productAttributes';
import './ProductPage.css';

export default function ProductPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [relatedError, setRelatedError] = useState('');
  const [relatedRetry, setRelatedRetry] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setProduct(null);
    setRelatedProducts([]);
    setEnquiryOpen(false);

    fetchProductById(productId)
      .then((response) => {
        if (active) setProduct(response);
      })
      .catch((requestError) => {
        if (active) {
          setProduct(null);
          setError(requestError.message || 'Could not load this product.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!product) return undefined;
    let active = true;
    setRelatedLoading(true);
    setRelatedError('');

    fetchProducts()
      .then((products) => {
        if (!active) return;
        const related = products
          .filter(
            (item) =>
              item.status !== false &&
              String(item.id) !== String(product.id) &&
              item.category_id != null &&
              String(item.category_id) === String(product.category_id)
          )
          .slice(0, 4);
        setRelatedProducts(related);
      })
      .catch((requestError) => {
        if (active) {
          setRelatedProducts([]);
          setRelatedError(requestError.message || 'Related pieces could not be loaded.');
        }
      })
      .finally(() => {
        if (active) setRelatedLoading(false);
      });

    return () => {
      active = false;
    };
  }, [product, relatedRetry]);

  const attributes = useMemo(
    () => (product ? getProductAttributes(product) : []),
    [product]
  );
  const craftAttributes = useMemo(() => getCraftAttributes(attributes), [attributes]);
  const closeEnquiry = useCallback(() => setEnquiryOpen(false), []);

  let content;
  if (loading) {
    content = (
      <section className="pdp-state" aria-live="polite">
        <p className="text-label">Aartimithila Kraft</p>
        <h1 className="heading-display">Loading this handcrafted piece…</h1>
      </section>
    );
  } else if (error || !product) {
    content = (
      <section className="pdp-state" role={error ? 'alert' : 'status'}>
        <p className="text-label">{error ? 'Unable to load product' : 'Product not found'}</p>
        <h1 className="heading-display">The piece you requested is unavailable.</h1>
        {error && <p className="text-body">{error}</p>}
        <Link to="/collections" className="btn-primary">Back to collections</Link>
      </section>
    );
  } else {
    content = (
      <section className="pdp-section">
        <nav className="pdp-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/collections">Collections</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="pdp-product-layout">
          <ProductImageGallery product={product} />
          <ProductInformation
            product={product}
            attributes={attributes}
            onEnquire={() => setEnquiryOpen(true)}
          />
        </div>

        <div className="pdp-secondary-content">
          {product.description && (
            <section className="pdp-content-section" aria-labelledby="pdp-description-title">
              <h2 id="pdp-description-title">Product description</h2>
              <p className="pdp-description-copy">{product.description}</p>
            </section>
          )}

          {attributes.length > 0 && (
            <section className="pdp-content-section" aria-labelledby="pdp-specifications-title">
              <h2 id="pdp-specifications-title">Specifications</h2>
              <dl className="pdp-specifications">
                {attributes.map(({ label, value }) => (
                  <div className="pdp-specification" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {craftAttributes.length > 0 && (
            <section className="pdp-content-section" aria-labelledby="pdp-craft-title">
              <h2 id="pdp-craft-title">Craftsmanship &amp; artwork</h2>
              <div className="pdp-craft-details">
                {craftAttributes.map(({ label, value }) => (
                  <div className="pdp-craft-detail" key={label}>
                    <h3>{label}</h3>
                    <p>{value}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="pdp-related-section" aria-labelledby="pdp-related-title">
            <h2 id="pdp-related-title">Related handcrafted pieces</h2>
            {relatedLoading ? (
              <p className="pdp-related-message" aria-live="polite">Finding similar pieces…</p>
            ) : relatedError ? (
              <div className="pdp-related-message" role="status">
                <p>{relatedError}</p>
                <button type="button" className="pdp-related-retry" onClick={() => setRelatedRetry((count) => count + 1)}>
                  Try again
                </button>
              </div>
            ) : relatedProducts.length ? (
              <div className="pdp-related-grid">
                {relatedProducts.map((item) => (
                  <ProductCard key={item.id} product={item} categoryName={item.category_name} />
                ))}
              </div>
            ) : (
              <p className="pdp-related-message">No related pieces are available right now.</p>
            )}
          </section>
        </div>
      </section>
    );
  }

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main pdp-main">
        <div className="container">{content}</div>
      </main>
      <Footer />
      {enquiryOpen && product && (
        <ProductEnquiryModal product={product} onClose={closeEnquiry} />
      )}
    </div>
  );
}

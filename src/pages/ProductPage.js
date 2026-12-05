import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { fetchProductById } from '../services/productsService';
import { formatPrice, parseListValue } from '../utils/catalog';
import './ProductPage.css';

const getProductImages = (product) => {
  const gallery = (product.images || [])
    .filter((image) => image.status !== false)
    .map((image) => image.large || image.original || image.thumbnail)
    .filter(Boolean);

  return [...new Set([product.featured_image, product.cat_image, ...gallery].filter(Boolean))];
};

export default function ProductPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchProductById(productId)
      .then((response) => {
        if (active) {
          setProduct(response);
          setSelectedImage(getProductImages(response)[0] || '');
        }
      })
      .catch((requestError) => {
        if (active) {
          setProduct(null);
          setError(requestError.message || 'Could not load this product.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [productId]);

  const images = useMemo(() => (product ? getProductImages(product) : []), [product]);
  const details = product
    ? [
        ['Material', product.material],
        ['Weight', product.weight],
        ['Chain length', product.chain_length],
        ['Color', parseListValue(product.colors).join(', ')],
        ['Sizes', parseListValue(product.sizes).join(', ')],
        ['SKU', product.sku],
      ].filter(([, value]) => value)
    : [];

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
        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div className="pdp-main-image">
              {selectedImage ? (
                <img src={selectedImage} alt={product.name} />
              ) : (
                <span>Image unavailable</span>
              )}
            </div>
            {images.length > 1 && (
              <div className="pdp-thumbnails" aria-label="Product images">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={image}
                    className={selectedImage === image ? 'is-selected' : ''}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === image}
                    onClick={() => setSelectedImage(image)}
                  >
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pdp-content">
            <p className="text-label">{product.category_name || 'Handcrafted'}</p>
            {product.is_new_arrival && <span className="pdp-badge">New Arrival</span>}
            <h1 className="heading-display">{product.name}</h1>
            <p className="pdp-price">{formatPrice(product.price)}</p>
            {product.description && <p className="text-body pdp-description">{product.description}</p>}

            {details.length > 0 && (
              <dl className="pdp-details">
                {details.map(([label, value]) => (
                  <div className="pdp-detail-row" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="pdp-actions">
              <Link to="/contact" className="btn-primary">Ask about this piece</Link>
              <Link to="/collections" className="pdp-continue-link">Continue exploring</Link>
            </div>
          </div>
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
    </div>
  );
}

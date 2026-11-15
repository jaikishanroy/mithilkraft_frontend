import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { products } from '../data/products';

export default function ProductPage() {
  const { productId } = useParams();
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return (
      <div className="page-shell">
        <Header />
        <main className="page-main">
          <section className="page-hero">
            <div className="container small-container">
              <p className="text-label">Product not found</p>
              <h1 className="heading-display">The page you requested is unavailable.</h1>
              <Link to="/collections" className="btn-primary">
                Back to collections
              </Link>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main product-page-main">
        <section className="product-detail section-spacing">
          <div className="container product-detail-grid">
            <div className="featured-image-wrapper product-detail-image">
              <img src={product.image} alt={product.name} />
            </div>

            <div className="featured-content product-detail-content">
              <p className="text-label featured-label">{product.category}</p>
              <h1 className="heading-display featured-title">{product.name}</h1>
              <p className="featured-price">{product.price}</p>
              <p className="text-body featured-description">{product.description}</p>

              <div className="featured-details">
                {product.details.map((detail) => (
                  <div className="detail-row" key={detail.label}>
                    <span className="detail-label">{detail.label}</span>
                    <span className="detail-value">{detail.value}</span>
                  </div>
                ))}
              </div>

              <div className="product-actions">
                <Link to="/contact" className="btn-primary">
                  Book an Appointment
                </Link>
                <Link to="/collections" className="btn-text">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

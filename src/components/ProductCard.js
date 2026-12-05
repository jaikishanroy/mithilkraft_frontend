import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/catalog';
import './ProductCard.css';

const getProductImage = (product, index = 0) => {
  const images = (product.images || []).filter((image) => image.status !== false);
  if (index === 0) {
    return product.featured_image || product.cat_image || images[0]?.large || images[0]?.original || images[0]?.thumbnail || '';
  }
  return images[index]?.large || images[index]?.original || images[index]?.thumbnail || '';
};

export default function ProductCard({ product, categoryName }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = getProductImage(product);
  const hoverImage = getProductImage(product, 1);

  return (
    <Link
      to={`/products/${product.id}`}
      className="plp-product-link"
      aria-label={`View ${product.name}`}
    >
      <article className="plp-product-card">
        <div className="plp-product-image">
          {image && !imageFailed ? (
            <>
              <img
                className="plp-product-image-primary"
                src={image}
                alt={product.name}
                loading="lazy"
                onError={() => setImageFailed(true)}
              />
              {hoverImage && hoverImage !== image && (
                <img
                  className="plp-product-image-hover"
                  src={hoverImage}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                />
              )}
            </>
          ) : (
            <span className="plp-image-placeholder" aria-label="Product image unavailable">
              Aartimithila Kraft
            </span>
          )}
          {product.is_new_arrival && <span className="plp-product-badge">New Arrival</span>}
        </div>
        <div className="plp-product-info">
          <p className="plp-product-category">{categoryName || product.category_name || 'Handcrafted'}</p>
          <h2 className="plp-product-name">{product.name}</h2>
          <p className="plp-product-price">{formatPrice(product.price)}</p>
        </div>
      </article>
    </Link>
  );
}

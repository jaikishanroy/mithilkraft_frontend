import { formatPrice } from '../utils/catalog';

const getAvailability = (product) => {
  if (typeof product.availability === 'string' && product.availability.trim()) {
    return product.availability;
  }
  if (typeof product.in_stock === 'boolean') {
    return product.in_stock ? 'In stock' : 'Currently unavailable';
  }
  if (typeof product.quantity === 'number') {
    return product.quantity > 0 ? 'In stock' : 'Currently unavailable';
  }
  return product.status === false ? 'Currently unavailable' : 'Please enquire to confirm';
};

export default function ProductInformation({ product, attributes, onEnquire }) {
  const originalPrice = product.original_price || product.compare_at_price || product.mrp;
  const keyAttributes = attributes.filter(({ label }) =>
    /^(color|size|fabric|material)$/i.test(label)
  );

  return (
    <div className="pdp-content">
      <p className="text-label pdp-category">{product.category_name || 'Handcrafted'}</p>
      {product.is_new_arrival && <span className="pdp-badge">New Arrival</span>}
      <h1 className="heading-display">{product.name}</h1>

      <div className="pdp-price-row">
        <p className="pdp-price">{formatPrice(product.price)}</p>
        {originalPrice && (
          <p className="pdp-original-price" aria-label="Original price">
            {formatPrice(originalPrice)}
          </p>
        )}
      </div>

      <dl className="pdp-meta">
        <div>
          <dt>Availability</dt>
          <dd>{getAvailability(product)}</dd>
        </div>
        {product.sku && (
          <div>
            <dt>SKU</dt>
            <dd>{product.sku}</dd>
          </div>
        )}
      </dl>

      {keyAttributes.length > 0 && (
        <dl className="pdp-key-attributes">
          {keyAttributes.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <button type="button" className="pdp-enquire-button" onClick={onEnquire}>
        ENQUIRE ABOUT THIS PRODUCT
      </button>
      <p className="pdp-enquiry-note">Our team will help with availability, details and delivery.</p>
    </div>
  );
}

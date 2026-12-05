import { useEffect, useState } from 'react';
import { http } from '../utils/http';

export default function ProductEnquiryModal({ product, onClose }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose, submitting]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    const formData = new FormData(event.currentTarget);
    const customerMessage = String(formData.get('message') || '').trim();
    const query = `Product enquiry: ${product.name} (ID: ${product.id})\n\n${customerMessage}`;

    try {
      await http.post('/contact', {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        url: window.location.href,
        query,
      });
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.message || 'Your enquiry could not be sent. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="pdp-enquiry-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section
        className="pdp-enquiry-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-enquiry-title"
      >
        <div className="pdp-enquiry-header">
          <div>
            <p className="text-label">Aartimithila Kraft</p>
            <h2 id="pdp-enquiry-title">{submitted ? 'Enquiry received' : 'Enquire about this product'}</h2>
          </div>
          <button
            type="button"
            className="pdp-enquiry-close"
            aria-label="Close enquiry form"
            onClick={onClose}
            disabled={submitting}
          >
            ×
          </button>
        </div>

        {submitted ? (
          <div className="pdp-enquiry-success" role="status">
            <p>Thank you. Your enquiry for <strong>{product.name}</strong> has been sent.</p>
            <button type="button" className="pdp-enquire-button" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form className="pdp-enquiry-form" onSubmit={handleSubmit}>
            <div className="pdp-enquiry-product">
              <span>Product</span>
              <strong>{product.name}</strong>
              <small>Product ID: {product.id}</small>
            </div>
            <label>
              Your name
              <input type="text" name="name" autoComplete="name" required maxLength="255" autoFocus />
            </label>
            <label>
              Email address
              <input type="email" name="email" autoComplete="email" required maxLength="255" />
            </label>
            <label>
              Phone number
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                required
                minLength="7"
                maxLength="16"
                inputMode="tel"
              />
            </label>
            <label>
              Message
              <textarea
                name="message"
                rows="4"
                required
                maxLength="2000"
                defaultValue="I would like to know more about this product."
              />
            </label>

            {error && <p className="pdp-enquiry-error" role="alert">{error}</p>}
            <button type="submit" className="pdp-enquire-button" disabled={submitting}>
              {submitting ? 'SENDING…' : 'SEND ENQUIRY'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

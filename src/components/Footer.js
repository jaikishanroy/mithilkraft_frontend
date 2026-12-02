import { Link } from 'react-router-dom';

const footerCollections = [
  { label: 'All Collections', href: '/collections' },
  { label: 'Sarees', href: '/collections' },
  { label: 'Suits & Kurtas', href: '/collections' },
  { label: 'Dupattas', href: '/collections' },
  { label: 'Bags & Handcrafted Pieces', href: '/collections' },
];

const companyLinks = [
  { label: 'Our Story', href: '/#story' },
  { label: 'Craftsmanship', href: '/#craftsmanship' },
  { label: 'Contact Us', href: '/contact' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-logo">
              Aartimithila <span>Kraft</span>
            </p>
            <p className="footer-tagline">
              Madhubani-inspired textiles and handcrafted pieces rooted in the artistic heritage of Mithila.
            </p>
          </div>

          <div className="footer-column">
            <h4 className="footer-column-title">Collections</h4>
            <ul className="footer-links">
              {footerCollections.map((item) => (
                <li key={item.label}>
                  <Link to={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-column">
            <h4 className="footer-column-title">Company</h4>
            <ul className="footer-links">
              {companyLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-column footer-contact">
            <h4 className="footer-column-title">Get in Touch</h4>
            <p>
              Questions about a product or order? Contact our team using the details below.
            </p>
            <div className="footer-contact-info">
              <p><span className="footer-detail-label">Address</span><span className="footer-placeholder">[Add business address, city, and PIN code]</span></p>
              <p><span className="footer-detail-label">Phone</span><span className="footer-placeholder">[Add customer support phone]</span></p>
              <p><span className="footer-detail-label">Email</span><span className="footer-placeholder">[Add customer support email]</span></p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Aartimithila Kraft. All rights reserved.
          </p>
          <div className="footer-social">
            <a href="https://www.instagram.com/aartikraft" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="https://www.facebook.com/aartikraft" target="_blank" rel="noreferrer">
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

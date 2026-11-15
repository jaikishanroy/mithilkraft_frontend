import { Link } from 'react-router-dom';

const footerCollections = [
  { label: 'All Collections', href: '/collections' },
  { label: 'Bridal', href: '/collections' },
  { label: 'Everyday Elegance', href: '/collections' },
  { label: 'Statement Pieces', href: '/collections' },
  { label: "Men's Collection", href: '/collections' },
];

const companyLinks = [
  { label: 'Our Story', href: '/#story' },
  { label: 'Craftsmanship', href: '/#craftsmanship' },
  { label: 'Visit Us', href: '/contact' },
  { label: 'Custom Design', href: '/contact' },
  { label: 'Care Guide', href: '/contact' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-logo">
              Maison <span>Dorée</span>
            </p>
            <p className="footer-tagline">
              Handcrafted gold jewelry of exceptional quality and timeless elegance. Family-owned atelier since 1987.
            </p>
            <div className="footer-contact-info">
              <p>742 Fifth Avenue, Suite 1200</p>
              <p>New York, NY 10019</p>
              <p>
                <a href="tel:+12125551234">+1 (212) 555-1234</a>
              </p>
              <p>
                <a href="mailto:hello@maisondoree.com">hello@maisondoree.com</a>
              </p>
            </div>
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

          <div className="footer-column footer-about">
            <h4 className="footer-column-title">About This Website</h4>
            <p>
              This is a free HTML CSS template designed for gold jewelry boutiques and luxury brands.
            </p>
            <p>
              You may download and use this template for your website. Please support us by keeping the credit link to{' '}
              <a href="https://templatemo.com" target="_blank" rel="noreferrer">
                TemplateMo
              </a>
              .
            </p>
            <p>
              Images:{' '}
              <a href="https://unsplash.com" target="_blank" rel="noreferrer">
                Unsplash
              </a>
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © 2026 Maison Dorée. Design:{' '}
            <a href="https://templatemo.com" target="_blank" rel="nofollow noreferrer">
              TemplateMo
            </a>
          </p>
          <div className="footer-social">
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="https://www.pinterest.com" target="_blank" rel="noreferrer">
              Pinterest
            </a>
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer">
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

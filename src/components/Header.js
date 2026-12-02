import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Collections', href: '/collections' },
  { label: 'Our Story', href: '/#story' },
  { label: 'Craftsmanship', href: '/#craftsmanship' },
  { label: 'Visit Us', href: '/contact' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 100);
    handleScroll();
    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileNavOpen]);

  const closeMobileNav = () => setMobileNavOpen(false);
  const toggleMobileNav = () => setMobileNavOpen((previous) => !previous);

  return (
    <>
      <header className={`site-header ${isScrolled ? 'scrolled' : ''}`} id="header">
        <div className="container">
          <div className="header-inner">
            <Link to="/" className="brand-logo-link" aria-label="Aartimithila Kraft home">
              <img
                src="/Images_home/IMG_5640.PNG"
                alt="Aartimithila Kraft logo"
                className="brand-logo"
              />
              <span className="brand-text">
                Aartimithila <span>Kraft</span>
              </span>
            </Link>

            <nav className="nav-main" aria-label="Main navigation">
              {navItems.map((item) => (
                <Link key={item.href} to={item.href}>
                  {item.label}
                </Link>
              ))}
              <Link to="/contact" className="nav-cta">
                Call Inquiry
              </Link>
            </nav>

            <button
              className="menu-toggle"
              id="menuToggle"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="mobileNav"
              type="button"
              onClick={toggleMobileNav}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-overlay ${mobileNavOpen ? 'active' : ''}`}
        id="mobileOverlay"
        onClick={closeMobileNav}
        aria-hidden={!mobileNavOpen}
      ></div>

      <nav className={`mobile-nav ${mobileNavOpen ? 'active' : ''}`} id="mobileNav" aria-label="Mobile navigation">
        <button
          className="mobile-nav-close"
          id="mobileNavClose"
          type="button"
          aria-label="Close menu"
          onClick={closeMobileNav}
        >
          ×
        </button>
        <ul className="mobile-nav-links">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link to={item.href} onClick={closeMobileNav}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mobile-nav-cta">
          <Link to="/contact" className="btn-primary" onClick={closeMobileNav}>
            Book Appointment
          </Link>
        </div>
      </nav>
    </>
  );
}

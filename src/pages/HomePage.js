import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { collectionItems, stats, testimonials } from '../data/products';
import http from '../utils/http';

const defaultHeroSlides = [
  {
    title: 'Serpentine Collection',
    price: 'From $2,400',
    image: `${process.env.PUBLIC_URL}/images/maison-hero-01.jpg`,
  },
  {
    title: 'Aurora Pendant',
    price: 'From $4,850',
    image: `${process.env.PUBLIC_URL}/images/maison-hero-02.jpg`,
  },
  {
    title: 'Heritage Rings',
    price: 'From $3,200',
    image: `${process.env.PUBLIC_URL}/images/maison-hero-03.jpg`,
  },
];

const defaultNewArrival = {
  title: 'Aurora Pendant',
  badge: 'New Arrival',
  description:
    'Inspired by the ethereal dance of northern lights, the Aurora Pendant captures the fluid movement of light through hand-hammered 22-karat gold. Each surface catches and reflects light differently, creating a mesmerizing display of golden hues.',
  image: `${process.env.PUBLIC_URL}/images/maison-hero-02.jpg`,
  price: '$4,850',
  material: '22K Yellow Gold',
  weight: '18.5 grams',
  chainLength: '18 inches (adjustable)',
  colors: ['Gold', 'Rose Gold', 'Silver'],
  sizes: ['Small', 'Medium', 'Large'],
  quantity: 1,
};

const parseListValue = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value)
    .split(/[|,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
};

export default function HomePage() {
  const [heroSlides, setHeroSlides] = useState(defaultHeroSlides);
  const [newArrival, setNewArrival] = useState(defaultNewArrival);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadSlides = async () => {
      try {
        const response = await http.get('/slider_images?block=1');
        const slides = Array.isArray(response) ? response : response?.items || [];

        if (!slides.length) {
          return;
        }

        const mappedSlides = slides.map((slide, index) => ({
          title: slide.title || defaultHeroSlides[index % defaultHeroSlides.length].title,
          price: slide.price || defaultHeroSlides[index % defaultHeroSlides.length].price,
          image: slide.image || slide.hover_image || defaultHeroSlides[index % defaultHeroSlides.length].image,
        }));

        if (isMounted) {
          setHeroSlides(mappedSlides);
          setCurrentSlide(0);
        }
      } catch (error) {
        if (isMounted) {
          setHeroSlides(defaultHeroSlides);
        }
      }
    };

    const loadNewArrival = async () => {
      try {
        const response = await http.get('/new_arrival_feature');
        const payload = response && !Array.isArray(response) ? response : null;

        if (!payload || !isMounted) {
          return;
        }

        setNewArrival({
          title: payload.title || defaultNewArrival.title,
          badge: payload.badge || defaultNewArrival.badge,
          description: payload.description || defaultNewArrival.description,
          image: payload.image || defaultNewArrival.image,
          price: payload.price || defaultNewArrival.price,
          material: payload.material || defaultNewArrival.material,
          weight: payload.weight || defaultNewArrival.weight,
          chainLength: payload.chain_length || defaultNewArrival.chainLength,
          colors: parseListValue(payload.color_options || payload.colors),
          sizes: parseListValue(payload.size_options || payload.sizes),
          quantity: Number(payload.quantity) || 1,
        });
      } catch (error) {
        if (isMounted) {
          setNewArrival(defaultNewArrival);
        }
      }
    };

    loadSlides();
    loadNewArrival();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!heroSlides.length) {
      return undefined;
    }

    const timer = setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % heroSlides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    const sectionNodes = document.querySelectorAll('section:not(.hero)');
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);

    sectionNodes.forEach((section) => {
      section.style.opacity = '0';
      section.style.transform = 'translateY(30px)';
      section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    alert('Thank you for your inquiry! We will contact you within 24 hours to confirm your appointment.');
    event.target.reset();
  };

  return (
    <div className="App-shell" id="top">
      <Header />

      <main>
        <section className="hero">
          <div className="hero-image">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.title}
                className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                data-title={slide.title}
                data-price={slide.price}
              >
                <img src={slide.image} alt={slide.title} />
              </div>
            ))}

          </div>
        </section>

        <section className="featured-piece">
          <div className="container">
            <div className="featured-grid">
              <div className="featured-image-wrapper">
                <div className="featured-image">
                  <img src={newArrival.image} alt={newArrival.title} />
                </div>
                <div className="featured-badge">{newArrival.badge}</div>
              </div>

              <div className="featured-content">
                <p className="text-label featured-label">Featured Piece</p>
                <h2 className="heading-display featured-title">{newArrival.title}</h2>
                <div
                  className="text-body featured-description"
                  dangerouslySetInnerHTML={{ __html: newArrival.description }}
                />
                <div className="featured-details">
                  <div className="detail-row">
                    <span className="detail-label">Material</span>
                    <span className="detail-value">{newArrival.material}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Weight</span>
                    <span className="detail-value">{newArrival.weight}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Chain Length</span>
                    <span className="detail-value">{newArrival.chainLength}</span>
                  </div>
                  {newArrival.colors.length > 0 && (
                    <div className="detail-row">
                      <span className="detail-label">Color</span>
                      <span className="detail-value">{newArrival.colors.join(', ')}</span>
                    </div>
                  )}
                  {newArrival.sizes.length > 0 && (
                    <div className="detail-row">
                      <span className="detail-label">Sizes</span>
                      <span className="detail-value">{newArrival.sizes.join(', ')}</span>
                    </div>
                  )}
                </div>
                <p className="featured-price">{newArrival.price}</p>
                <a href="#contact" className="btn-primary">
                  Inquire About This Piece
                </a>
                {newArrival.quantity > 0 && (
                  <p className="text-body featured-quantity">Available stock: {newArrival.quantity}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="collections" id="collections">
          <div className="container">
            <div className="section-header">
              <div className="section-header-left">
                <h2 className="heading-display section-title">Our Collections</h2>
                <p className="text-body section-subtitle">Discover pieces crafted for every chapter of your story</p>
              </div>
              <a href="#collections" className="btn-text">
                View All Collections
              </a>
            </div>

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

        <section className="story" id="story">
          <div className="container">
            <div className="story-grid">
              <div className="story-content">
                <p className="text-label story-label">Our Heritage</p>
                <h2 className="heading-display story-title">Three Generations of Golden Mastery</h2>
                <p className="text-body story-text">
                  Founded in 1987 by master goldsmith Henri Beaumont, Maison Dorée has remained a family atelier dedicated to the art of fine gold jewelry. What began in a small workshop in the heart of the jewelry district has blossomed into a celebrated house known for impeccable craftsmanship.
                </p>
                <p className="text-body story-text">
                  Today, our third-generation artisans continue the tradition, blending time-honored techniques with contemporary design sensibilities. Every piece that leaves our workshop carries the weight of this legacy.
                </p>
                <div className="story-signature">
                  <p className="signature-name">Isabelle Beaumont</p>
                  <p className="signature-title">Creative Director</p>
                </div>
              </div>

              <div className="story-images">
                <div className="story-image">
                  <img src="/images/maison-doree-05.jpg" alt="Goldsmith at work" />
                </div>
                <div className="story-image">
                  <img src="/images/maison-doree-06.jpg" alt="Jewelry crafting detail" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="craftsmanship" id="craftsmanship">
          <div className="container">
            <div className="craft-grid">
              <div className="craft-content">
                <p className="text-label">The Art of Creation</p>
                <h2 className="heading-display craft-title">Crafted by Hand, Treasured Forever</h2>
                <p className="text-body craft-text">
                  Each Maison Dorée piece undergoes a meticulous journey from concept to completion. Our artisans employ traditional goldsmithing techniques passed down through generations, ensuring every curve, texture, and finish meets our exacting standards.
                </p>
                <ul className="craft-list text-body">
                  <li>Hand-selected materials from ethical sources</li>
                  <li>Traditional lost-wax casting and hand-forging</li>
                  <li>Multiple quality inspections at every stage</li>
                  <li>Personalized finishing and custom sizing</li>
                </ul>
                <a href="#contact" className="btn-primary">
                  Commission a Custom Piece
                </a>
              </div>

              <div className="craft-image-wrapper">
                <div className="craft-image">
                  <img src="/images/maison-doree-07.jpg" alt="Jewelry craftsmanship workshop" />
                </div>
                <div className="craft-stats">
                  {stats.map((stat) => (
                    <div className="stat-item" key={stat.label}>
                      <p className="stat-number">{stat.number}</p>
                      <p className="stat-label">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="testimonials">
          <div className="container">
            <div className="testimonials-header">
              <p className="text-label">Client Stories</p>
              <h2 className="heading-display testimonials-title">Treasured by Many</h2>
              <p className="text-body testimonials-subtitle">What our clients say about their Maison Dorée experience</p>
            </div>

            <div className="testimonials-grid">
              {testimonials.map((testimonial) => (
                <div className="testimonial-card" key={testimonial.name}>
                  <div className="testimonial-stars">
                    <span>★</span>
                    <span>★</span>
                    <span>★</span>
                    <span>★</span>
                    <span>★</span>
                  </div>
                  <p className="testimonial-text">{testimonial.text}</p>
                  <div className="testimonial-author">
                    <div className="testimonial-avatar">
                      <img src={testimonial.image} alt={testimonial.name} />
                    </div>
                    <div className="testimonial-info">
                      <p className="testimonial-name">{testimonial.name}</p>
                      <p className="testimonial-detail">{testimonial.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="container">
            <div className="contact-grid">
              <div className="contact-content">
                <p className="text-label">Visit Our Atelier</p>
                <h2 className="heading-display contact-title">Experience Maison Dorée</h2>
                <p className="text-body contact-text">
                  We invite you to visit our atelier for a personal consultation. Discover our collections in an intimate setting and work with our designers to create something truly unique.
                </p>

                <div className="contact-details">
                  <div className="contact-item">
                    <p className="contact-item-label">Address</p>
                    <p className="contact-item-value">
                      742 Fifth Avenue, Suite 1200
                      <br />
                      New York, NY 10019
                    </p>
                  </div>
                  <div className="contact-item">
                    <p className="contact-item-label">Hours</p>
                    <p className="contact-item-value">
                      Tuesday – Saturday, 10:00 AM to 06:00 PM
                      <br />
                      Sunday – Monday, By Appointment
                    </p>
                  </div>
                  <div className="contact-item">
                    <p className="contact-item-label">Contact</p>
                    <p className="contact-item-value">
                      <a href="tel:+12125551234">+1 (212) 555-1234</a>
                      <br />
                      <a href="mailto:hello@maisondoree.com">hello@maisondoree.com</a>
                    </p>
                  </div>
                </div>
              </div>

              <div className="contact-form-wrapper">
                <h3 className="form-title">Request an Appointment</h3>
                <form id="appointmentForm" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="name">
                      Full Name
                    </label>
                    <input type="text" id="name" name="name" className="form-input" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">
                      Email Address
                    </label>
                    <input type="email" id="email" name="email" className="form-input" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">
                      Phone Number
                    </label>
                    <input type="tel" id="phone" name="phone" className="form-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="message">
                      Tell Us About Your Visit
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      className="form-textarea"
                      placeholder="Interested in a specific collection? Planning a custom piece?"
                    ></textarea>
                  </div>
                  <button type="submit" className="form-submit">
                    Request Appointment
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

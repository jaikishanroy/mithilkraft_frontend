import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { testimonials } from '../data/products';
import http from '../utils/http';

const makeTextileFallback = (paper, fabric, accent) => {
  const image = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
      <defs>
        <linearGradient id="paper" x2="1" y2="1">
          <stop stop-color="${paper}"/>
          <stop offset="1" stop-color="#e6d8c5"/>
        </linearGradient>
        <linearGradient id="silk" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="${fabric}"/>
          <stop offset=".55" stop-color="${accent}"/>
          <stop offset="1" stop-color="${fabric}"/>
        </linearGradient>
        <pattern id="motif" width="76" height="76" patternUnits="userSpaceOnUse">
          <path d="M38 8 48 38 38 68 28 38Z" fill="none" stroke="${accent}" stroke-width="2"/>
          <circle cx="38" cy="38" r="4" fill="${accent}"/>
        </pattern>
      </defs>
      <rect width="1600" height="1000" fill="url(#paper)"/>
      <path d="M850-70c270 170 390 260 750 255v885H850c175-270 230-510 0-750Z" fill="url(#silk)"/>
      <path d="M850-70c270 170 390 260 750 255v885H850c175-270 230-510 0-750Z" fill="url(#motif)" opacity=".42"/>
      <path d="M835-40c255 180 400 305 765 295M835 320c220 180 315 370 95 730" fill="none" stroke="${accent}" stroke-width="8" opacity=".8"/>
      <path d="M1110 0c-60 210-40 490 40 720m165-670c-30 230 15 470 110 670" fill="none" stroke="${accent}" stroke-width="3" opacity=".42"/>
    </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(image)}`;
};

const defaultHeroSlides = [
  {
    title: 'Sarees for Every Celebration',
    price: 'Tradition, woven into every thread',
    image: makeTextileFallback('#f3e7d4', '#792f3e', '#d2a65c'),
  },
  {
    title: 'The Art of Timeless Craft',
    price: 'Thoughtfully handcrafted, beautifully yours',
    image: makeTextileFallback('#efe3ce', '#245148', '#c6934d'),
  },
  {
    title: 'Carry a Story of Mithila',
    price: 'Distinctive details, made by hand',
    image: makeTextileFallback('#f1e4d7', '#a94e37', '#5b3b58'),
  },
];

const parseListValue = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value)
    .split(/[|,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
};

const featuredDetailLabels = {
  category: 'Category',
  type: 'Category',
  product_type: 'Category',
  fabric: 'Fabric',
  material: 'Material',
  color: 'Color',
  colors: 'Color',
  color_options: 'Color',
  work: 'Work',
  embellishment: 'Work',
  craft: 'Craft',
  technique: 'Craft',
  print: 'Print',
  occasion: 'Occasion',
  sizes: 'Sizes',
  size_options: 'Sizes',
};

const getFeaturedDetails = (product) => {
  const entries = [
    ...Object.entries(product.attributes || {}),
    ['category', product.category],
    ['type', product.type],
    ['product_type', product.productType],
    ['fabric', product.fabric],
    ['material', product.material],
    ['color', product.color],
    ['colors', product.colors],
    ['color_options', product.colorOptions],
    ['work', product.work],
    ['embellishment', product.embellishment],
    ['craft', product.craft],
    ['technique', product.technique],
    ['print', product.print],
    ['occasion', product.occasion],
    ['sizes', product.sizes],
    ['size_options', product.sizeOptions],
    ...(product.details || []).map(({ label, value }) => [label, value]),
  ];
  const seenLabels = new Set();

  return entries.reduce((details, [key, value]) => {
    const normalizedKey = String(key || '')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');
    const label = featuredDetailLabels[normalizedKey];
    const displayValue = parseListValue(value).join(', ');

    if (label && displayValue && !seenLabels.has(label)) {
      details.push({ label, value: displayValue });
      seenLabels.add(label);
    }

    return details;
  }, []);
};

export default function HomePage() {
  const [heroSlides, setHeroSlides] = useState(defaultHeroSlides);
  const [newArrival, setNewArrival] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [homepageCategories, setHomepageCategories] = useState([]);
  const [homepageCategoriesLoading, setHomepageCategoriesLoading] = useState(true);
  const [homepageCategoriesError, setHomepageCategoriesError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadHomepageCategories = async () => {
      try {
        const response = await http.get('/all_cat', {
          params: { show_on_homepage: true },
        });
        const categories = Array.isArray(response)
          ? response
          : Array.isArray(response?.items)
            ? response.items
            : null;

        if (!Array.isArray(categories)) {
          console.error('Unexpected response while loading homepage categories:', response);
          throw new Error('Unexpected response while loading homepage categories');
        }

        if (isMounted) {
          setHomepageCategories(
            categories.filter(
              (category) =>
                category.status !== false &&
                category.show_on_homepage === true &&
                typeof category.name === 'string' &&
                category.name.trim() &&
                typeof category.image === 'string' &&
                category.image.trim()
            ).map((category) => ({
              ...category,
              image: /^https?:\/\//i.test(category.image)
                ? category.image
                : response?.base_url
                  ? new URL(
                      category.image,
                      `${response.base_url.replace(/\/+$/, '')}/`
                    ).toString()
                  : category.image,
            }))
          );
          setHomepageCategoriesLoading(false);
        }
      } catch (error) {
        if (isMounted) {
          setHomepageCategoriesError(error.message || 'Could not load homepage categories');
          setHomepageCategoriesLoading(false);
        }
      }
    };

    const loadSlides = async () => {
      try {
        const response = await http.get('/slider_images');
        const slides = Array.isArray(response) ? response : response?.items || [];

        if (!slides.length) {
          return;
        }

        const mappedSlides = slides
          .filter((slide) => slide.status !== false && slide.title && (slide.image || slide.hover_image))
          .map((slide) => ({
            id: slide.id,
            title: slide.title,
            description: slide.description || '',
            subtitle: slide.subtitle || '',
            image: slide.image,
            url: slide.url,
          }));

        if (isMounted && mappedSlides.length) {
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
        const response = await http.get('/new_arrivals');
        const arrivals = Array.isArray(response) ? response : response?.items;
        const hasProductImage = (item) => item?.image || item?.image_url;
        const payload = Array.isArray(arrivals)
          ? arrivals.find((item) => (item?.title || item?.name) && hasProductImage(item))
          : response;

        if (!isMounted) {
          return;
        }

        if (!payload) {
          setNewArrival(null);
          return;
        }

        const title = payload.title || payload.name;
        const image = payload.image || payload.image_url;
        if (!title || !image) {
          setNewArrival(null);
          return;
        }

        setNewArrival({
          title,
          badge: payload.badge,
          description: payload.description,
          image,
          price: payload.price,
          category: payload.category,
          type: payload.type,
          productType: payload.product_type,
          fabric: payload.fabric,
          material: payload.material,
          color: payload.color,
          colors: payload.colors,
          colorOptions: payload.color_options,
          work: payload.work,
          embellishment: payload.embellishment,
          craft: payload.craft,
          technique: payload.technique,
          print: payload.print || payload.print_details,
          occasion: payload.occasion,
          sizes: payload.sizes,
          sizeOptions: payload.size_options,
          attributes: payload.attributes,
          details: Array.isArray(payload.details) ? payload.details : [],
          quantity: payload.quantity == null || payload.quantity === '' ? null : Number(payload.quantity),
        });
      } catch (error) {
        if (isMounted) {
          setNewArrival(null);
        }
      }
    };

    loadHomepageCategories();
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

  const featuredDetails = newArrival ? getFeaturedDetails(newArrival) : [];

  return (
    <div className="App-shell" id="top">
      <Header />

      <main>
        <section
          className="hero"
          aria-label="Featured collections"
          aria-roledescription="carousel"
        >
          <div className="hero-image">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.id ?? `${slide.title}-${index}`}
                className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                data-title={slide.title}
                data-description={slide.price}
                aria-hidden={index !== currentSlide}
              >
                <img src={slide.image} alt={slide.title} />
                <div className="hero-copy">
                  <p className="hero-tagline">Aartimithila Kraft · Rooted in heritage</p>
                  <h1 className="hero-title">{slide.title}</h1>
                  {slide.description && <p className="hero-description">{slide.description}</p>}
                  {/^https?:\/\//i.test(slide.url || '') ? (
                    <a href={slide.url} className="hero-cta">
                      Explore the collection <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <Link to={slide.url && slide.url.startsWith('/') ? slide.url : '/collections'} className="hero-cta">
                      Explore the collection <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {newArrival && (
          <section className="featured-piece" aria-label="Featured collection">
            <div className="container">
              <div className="featured-grid">
                <div className="featured-image-wrapper">
                  <div className="featured-image">
                    <img src={newArrival.image} alt={newArrival.title} />
                  </div>
                  <div className="featured-badge">{newArrival.badge || 'Featured Collection'}</div>
                </div>

                <div className="featured-content">
                  <p className="text-label featured-label">Handpicked for you</p>
                  <h2 className="heading-display featured-title">{newArrival.title}</h2>
                  {newArrival.description && (
                    <div
                      className="text-body featured-description"
                      dangerouslySetInnerHTML={{ __html: newArrival.description }}
                    />
                  )}
                  {featuredDetails.length > 0 && (
                    <div className="featured-details">
                      {featuredDetails.map((detail) => (
                        <div className="detail-row" key={detail.label}>
                          <span className="detail-label">{detail.label}</span>
                          <span className="detail-value">{detail.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {newArrival.price != null && newArrival.price !== '' && (
                    <p className="featured-price">₹{newArrival.price}</p>
                  )}
                  <a href="#contact" className="btn-primary featured-cta">
                    Ask about this piece <span aria-hidden="true">→</span>
                  </a>
                  {Number.isFinite(newArrival.quantity) && newArrival.quantity > 0 && (
                    <p className="text-body featured-quantity">
                      Available stock: {newArrival.quantity}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="collections" id="collections">
          <div className="container">
            <div className="section-header">
              <div className="section-header-left">
                <h2 className="heading-display section-title">Our Collections</h2>
                <p className="text-body section-subtitle">Discover pieces crafted for every chapter of your story</p>
              </div>
              <a href="/collections" className="btn-text">
                View All Collections
              </a>
            </div>

            {homepageCategoriesError ? (
              <p role="alert" className="text-body">{homepageCategoriesError}</p>
            ) : homepageCategoriesLoading ? (
              <p className="text-body">Loading collections...</p>
            ) : homepageCategories.length ? (
              <div className={`collections-grid homepage-collections-grid homepage-collections-grid--count-${homepageCategories.length}`}>
                {homepageCategories.map((category) => (
                  <a href={`/collections?category=${category.slug}`} className="collection-link" key={category.id}>
                  <article className="collection-item" key={category.id}>
                    <div className="collection-image">
                      <img src={category.image} alt={category.name} />
                    </div>
                    <div className="collection-overlay">
                      <h3 className="collection-name">{category.name}</h3>
                      <p className="collection-count">{category.description || 'Explore the collection'}</p>
                    </div>
                  </article>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-body">No homepage collections are available yet.</p>
            )}
          </div>
        </section>

        <section className="story" id="story">
          <div className="container">
            <div className="story-grid">
              <div className="story-content">
                <p className="text-label story-label">Mithila's Living Art</p>
                <h2 className="heading-display story-title">A Story Painted Across Generations</h2>
                <p className="text-body story-text">
                  Rooted in the Mithila region of Bihar and Nepal, Madhubani painting has long been practiced by local women. Once painted on the walls and floors of homes for festivals and weddings, it became a way to share stories of nature, devotion, and everyday life.
                </p>
                <p className="text-body story-text">
                  Recognized for its intricate lines, vivid patterns, and symbolic motifs, this folk-art tradition continues to evolve. Artists now bring its distinctive visual language to textiles and contemporary creations, keeping Mithila's heritage present in everyday life.
                </p>
                <div className="story-signature">
                  <p className="signature-name">The Mithila Region</p>
                  <p className="signature-title">A living tradition in Indian folk art</p>
                </div>
              </div>

              <div className="story-images">
                <figure className="story-image">
                  <img
                    src={homepageCategories[0]?.image || defaultHeroSlides[0].image}
                    alt={homepageCategories[0]?.name || 'Madhubani-inspired textile design'}
                  />
                </figure>
                <figure className="story-image">
                  <img
                    src={homepageCategories[1]?.image || defaultHeroSlides[1].image}
                    alt={homepageCategories[1]?.name || 'Traditional Mithila-inspired pattern'}
                  />
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section className="craftsmanship" id="craftsmanship">
          <div className="container">
            <div className="craft-grid">
              <div className="craft-content">
                <p className="text-label craft-label">Inspired by Mithila</p>
                <h2 className="heading-display craft-title">The Art Woven Into Every Thread</h2>
                <p className="text-body craft-text">
                  Madhubani art brings the stories, symbols, and vivid patterns of the Mithila region to life. At Aartimithila Kraft, this living folk-art tradition inspires the textiles and handcrafted pieces we bring together.
                </p>
                <ul className="craft-list text-body">
                  <li>Distinctive motifs rooted in Mithila's artistic heritage</li>
                  <li>Colorful patterns that celebrate traditional craft</li>
                  <li>Thoughtfully selected sarees, suits, kurtas, and more</li>
                </ul>
                <a href="#collections" className="btn-primary">
                  Explore our collections
                </a>
              </div>

              <div className="craft-image-wrapper">
                <div className="craft-image">
                  <img
                    src={homepageCategories[0]?.image || defaultHeroSlides[1].image}
                    alt={homepageCategories[0]?.name || 'Madhubani-inspired textile design'}
                  />
                </div>
                <div className="craft-caption">
                  <span className="craft-caption-label">Madhubani-inspired artistry</span>
                  <span className="craft-caption-text">Rooted in the Mithila region</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="testimonials">
          <div className="container">
            <div className="testimonials-header">
              <p className="text-label">Customer Reviews</p>
              <h2 className="heading-display testimonials-title">Stories in Every Stitch</h2>
              <p className="text-body testimonials-subtitle">
                Illustrative review copy for Mithila-inspired products. Replace with verified customer feedback before publishing.
              </p>
            </div>

            <div className="testimonials-grid">
              {testimonials.map((review) => (
                <article className="testimonial-card" key={`${review.name}-${review.detail}`}>
                  <div className="testimonial-meta">
                    {/* <span className="testimonial-sample-label">Sample</span> */}
                    <span className="testimonial-detail">{review.detail}</span>
                  </div>
                  <p className="testimonial-text">{review.text}</p>
                  <div className="testimonial-author">
                    <div className="testimonial-info">
                      <p className="testimonial-name">{review.name}</p>
                    </div>
                  </div>
                </article>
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

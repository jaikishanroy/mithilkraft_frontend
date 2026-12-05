import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ProductFilters from '../components/ProductFilters';
import { fetchCategories, fetchProducts, fetchProductsByCategory } from '../services/productsService';
import {
  filterAndSortProducts,
  getPriceBounds,
  getProductColors,
  getProductSizes,
} from '../utils/catalog';
import './CollectionsPage.css';

const PAGE_SIZE = 12;
const DEFAULT_SORT = 'featured';

const getSearchFilters = (searchParams) => {
  const normalizePrice = (value) => {
    if (!value) return '';
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? String(price) : '';
  };

  return {
    category: searchParams.get('category') || '',
    minPrice: normalizePrice(searchParams.get('min')),
    maxPrice: normalizePrice(searchParams.get('max')),
    colors: searchParams.getAll('color'),
    sizes: searchParams.getAll('size'),
  };
};

const getValidPage = (value) => {
  const parsed = Number.parseInt(value || '1', 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
};

const getProductCategoryName = (product, categories) =>
  categories.find((category) => String(category.id) === String(product.category_id))?.name ||
  product.category_name ||
  'Handcrafted';

export default function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categorySlug = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || DEFAULT_SORT;
  const page = getValidPage(searchParams.get('page'));
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState('');
  const [categoriesError, setCategoriesError] = useState('');
  const [filters, setFilters] = useState(() => getSearchFilters(searchParams));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setFilters(getSearchFilters(searchParams));
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    fetchCategories()
      .then((response) => {
        if (active) {
          setCategories(response.filter((category) => category.status !== false));
          setCategoriesError('');
        }
      })
      .catch((requestError) => {
        if (active) {
          setCategoriesError(requestError.message || 'Could not load categories.');
        }
      })
      .finally(() => {
        if (active) {
          setLoadingCategories(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoadingProducts(true);
      setError('');

      try {
        const response = categorySlug
          ? await fetchProductsByCategory(categorySlug)
          : await fetchProducts();
        if (active) {
          setProducts(response);
        }
      } catch (requestError) {
        if (active) {
          setProducts([]);
          setError(requestError.message || 'Could not load products.');
        }
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [categorySlug, reloadKey]);

  useEffect(() => {
    if (!mobileFiltersOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileFiltersOpen]);

  const activeProducts = useMemo(
    () => products.filter((product) => product.status !== false),
    [products]
  );
  const priceBounds = useMemo(() => getPriceBounds(activeProducts), [activeProducts]);
  const colors = useMemo(
    () => [...new Set(activeProducts.flatMap(getProductColors))].sort((a, b) => a.localeCompare(b)),
    [activeProducts]
  );
  const sizes = useMemo(
    () => [...new Set(activeProducts.flatMap(getProductSizes))].sort((a, b) => a.localeCompare(b)),
    [activeProducts]
  );

  const appliedFilters = useMemo(() => getSearchFilters(searchParams), [searchParams]);
  const filteredProducts = useMemo(
    () => filterAndSortProducts(activeProducts, { ...appliedFilters, sort }),
    [activeProducts, appliedFilters, sort]
  );
  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selectedCategory = categories.find((category) => category.slug === categorySlug);
  const activeFilterCount =
    Number(Boolean(appliedFilters.category)) +
    Number(Boolean(appliedFilters.minPrice || appliedFilters.maxPrice)) +
    appliedFilters.colors.length +
    appliedFilters.sizes.length;

  const updateAppliedFilters = (nextFilters) => {
    const nextParams = new URLSearchParams(searchParams);
    ['category', 'min', 'max', 'color', 'size', 'page'].forEach((key) => nextParams.delete(key));

    if (nextFilters.category) nextParams.set('category', nextFilters.category);
    const minValue = nextFilters.minPrice === '' ? '' : Number(nextFilters.minPrice);
    const maxValue = nextFilters.maxPrice === '' ? '' : Number(nextFilters.maxPrice);
    const safeMin = Number.isFinite(minValue)
      ? Math.max(priceBounds.min, Math.min(minValue, priceBounds.max))
      : '';
    const safeMax = Number.isFinite(maxValue)
      ? Math.max(priceBounds.min, Math.min(maxValue, priceBounds.max))
      : '';
    const normalizedMin = safeMin !== '' && safeMax !== '' && safeMin > safeMax ? safeMax : safeMin;
    const normalizedMax = safeMin !== '' && safeMax !== '' && safeMax < safeMin ? safeMin : safeMax;
    if (normalizedMin !== '') nextParams.set('min', String(normalizedMin));
    if (normalizedMax !== '') nextParams.set('max', String(normalizedMax));
    nextFilters.colors.forEach((color) => nextParams.append('color', color));
    nextFilters.sizes.forEach((size) => nextParams.append('size', size));
    setSearchParams(nextParams);
    setMobileFiltersOpen(false);
  };

  const clearAllFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    ['category', 'min', 'max', 'color', 'size', 'page', 'sort'].forEach((key) => nextParams.delete(key));
    setSearchParams(nextParams);
    setFilters({ category: '', minPrice: '', maxPrice: '', colors: [], sizes: [] });
    setMobileFiltersOpen(false);
  };

  const updateSort = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('page');
    if (value === DEFAULT_SORT) {
      nextParams.delete('sort');
    } else {
      nextParams.set('sort', value);
    }
    setSearchParams(nextParams);
  };

  const removeFilter = (key, value) => {
    const nextFilters = { ...appliedFilters };
    if (key === 'category') nextFilters.category = '';
    if (key === 'price') {
      nextFilters.minPrice = '';
      nextFilters.maxPrice = '';
    }
    if (key === 'color') nextFilters.colors = nextFilters.colors.filter((color) => color !== value);
    if (key === 'size') nextFilters.sizes = nextFilters.sizes.filter((size) => size !== value);
    updateAppliedFilters(nextFilters);
  };

  const goToPage = (nextPage) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
  };

  const activeFilterPanelProps = {
    categories,
    colors,
    sizes,
    priceBounds,
    filters,
    onChange: setFilters,
    onApply: () => updateAppliedFilters(filters),
    onClear: clearAllFilters,
  };

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main plp-main">
        <div className="container plp-container">
          <nav className="plp-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/collections">Collections</Link>
            {selectedCategory && (
              <>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{selectedCategory.name}</span>
              </>
            )}
          </nav>

          <header className="plp-heading">
            <p className="text-label">Aartimithila Kraft · Handcrafted in Mithila</p>
            <h1 className="heading-display">{selectedCategory?.name || 'Handcrafted collections'}</h1>
            <p className="plp-description">
              {selectedCategory?.description ||
                'Explore Madhubani-inspired textiles, sarees, accessories and handcrafted pieces rooted in Mithila.'}
            </p>
          </header>

          {categoriesError && (
            <p className="plp-inline-error" role="status">
              Category options are unavailable. {categoriesError}
            </p>
          )}

          <div className="plp-layout">
            <aside className="plp-sidebar" aria-label="Product filters">
              {!loadingCategories && (
                <ProductFilters {...activeFilterPanelProps} instanceId="desktop" />
              )}
            </aside>

            <section className="plp-results" aria-label="Products">
              <div className="plp-toolbar">
                <p className="plp-product-count" aria-live="polite">
                  {loadingProducts ? 'Loading pieces…' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'piece' : 'pieces'}`}
                </p>
                <div className="plp-toolbar-actions">
                  <button
                    type="button"
                    className="plp-mobile-filter-button"
                    onClick={() => {
                      setFilters(getSearchFilters(searchParams));
                      setMobileFiltersOpen(true);
                    }}
                    aria-expanded={mobileFiltersOpen}
                  >
                    Filter{activeFilterCount ? ` (${activeFilterCount})` : ''}
                  </button>
                  <label className="plp-sort-label" htmlFor="plp-sort">
                    <span>Sort by</span>
                    <select id="plp-sort" value={sort} onChange={(event) => updateSort(event.target.value)}>
                      <option value="featured">Featured</option>
                      <option value="newest">Newest first</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="name">Name: A to Z</option>
                    </select>
                  </label>
                </div>
              </div>

              {activeFilterCount > 0 && (
                <div className="plp-active-filters" aria-label="Active filters">
                  {appliedFilters.category && (
                    <button type="button" className="plp-filter-chip" onClick={() => removeFilter('category')}>
                      {selectedCategory?.name || 'Category'} <span aria-hidden="true">×</span>
                    </button>
                  )}
                  {(appliedFilters.minPrice || appliedFilters.maxPrice) && (
                    <button type="button" className="plp-filter-chip" onClick={() => removeFilter('price')}>
                      ₹{Number(appliedFilters.minPrice || priceBounds.min).toLocaleString('en-IN')} – ₹{Number(appliedFilters.maxPrice || priceBounds.max).toLocaleString('en-IN')}
                      <span aria-hidden="true">×</span>
                    </button>
                  )}
                  {appliedFilters.colors.map((color) => (
                    <button type="button" className="plp-filter-chip" key={color} onClick={() => removeFilter('color', color)}>
                      {color} <span aria-hidden="true">×</span>
                    </button>
                  ))}
                  {appliedFilters.sizes.map((size) => (
                    <button type="button" className="plp-filter-chip" key={size} onClick={() => removeFilter('size', size)}>
                      Size: {size} <span aria-hidden="true">×</span>
                    </button>
                  ))}
                  <button type="button" className="plp-clear-chip-button" onClick={clearAllFilters}>Clear all</button>
                </div>
              )}

              {error ? (
                <div className="plp-state-panel" role="alert">
                  <h2>We couldn’t load these pieces</h2>
                  <p>{error}</p>
                  <button type="button" className="plp-apply-button" onClick={() => setReloadKey((key) => key + 1)}>
                    Try again
                  </button>
                </div>
              ) : loadingProducts ? (
                <div className="plp-product-grid" aria-label="Loading products">
                  {Array.from({ length: 6 }, (_, index) => (
                    <div className="plp-product-skeleton" key={index} aria-hidden="true">
                      <div />
                      <span />
                      <span />
                    </div>
                  ))}
                </div>
              ) : visibleProducts.length ? (
                <>
                  <div className="plp-product-grid">
                    {visibleProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        categoryName={getProductCategoryName(product, categories)}
                      />
                    ))}
                  </div>
                  {pageCount > 1 && (
                    <nav className="plp-pagination" aria-label="Product pages">
                      <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                        Previous
                      </button>
                      <span>Page {currentPage} of {pageCount}</span>
                      <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === pageCount}>
                        Next
                      </button>
                    </nav>
                  )}
                </>
              ) : (
                <div className="plp-state-panel">
                  <h2>No pieces found</h2>
                  <p>Try adjusting your filters to discover more handcrafted pieces.</p>
                  <button type="button" className="plp-apply-button" onClick={clearAllFilters}>Clear filters</button>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />

      {mobileFiltersOpen && (
        <div className="plp-drawer-backdrop" onClick={() => setMobileFiltersOpen(false)}>
          <section
            className="plp-filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="plp-drawer-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="plp-drawer-header">
              <h2 id="plp-drawer-title">Refine your selection</h2>
              <button type="button" aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)}>×</button>
            </div>
            {!loadingCategories && (
              <ProductFilters {...activeFilterPanelProps} instanceId="mobile" />
            )}
          </section>
        </div>
      )}
    </div>
  );
}

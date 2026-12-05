const colorValue = (color) => {
  const knownColors = {
    black: '#292522',
    blue: '#355a78',
    brown: '#795548',
    green: '#536c4d',
    ivory: '#f3ead8',
    maroon: '#713943',
    mustard: '#c29a3d',
    orange: '#d27642',
    pink: '#d58a9a',
    purple: '#725477',
    red: '#a94e37',
    white: '#fffdf8',
    yellow: '#d5b94c',
  };
  const normalized = String(color).trim().toLowerCase();
  return knownColors[normalized] || (/^#[0-9a-f]{3,8}$/i.test(normalized) ? normalized : '#a69080');
};

const toggleValue = (values, value) =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

export default function ProductFilters({
  categories,
  colors,
  sizes,
  priceBounds,
  filters,
  onChange,
  onApply,
  onClear,
  instanceId,
}) {
  const minimum = Number(filters.minPrice === '' ? priceBounds.min : filters.minPrice);
  const maximum = Number(filters.maxPrice === '' ? priceBounds.max : filters.maxPrice);
  const sliderMax = Math.max(priceBounds.max, priceBounds.min + 1);
  const safeMinimum = Math.min(minimum, maximum);
  const safeMaximum = Math.max(maximum, minimum);

  return (
    <div className="plp-filter-panel">
      <div className="plp-filter-heading">
        <h2>Filters</h2>
        <button type="button" className="plp-clear-button" onClick={onClear}>
          Clear all
        </button>
      </div>

      <div className="plp-filter-section">
        <label className="plp-filter-label" htmlFor={`${instanceId}-category`}>Category</label>
        <select
          id={`${instanceId}-category`}
          className="plp-category-select"
          value={filters.category}
          onChange={(event) => onChange({ ...filters, category: event.target.value })}
        >
          <option value="">All categories</option>
          {categories.filter((category) => category.status !== false).map((category) => (
            <option key={category.id} value={category.slug}>
              {category.parent_id ? `— ${category.name}` : category.name}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="plp-filter-section">
        <legend className="plp-filter-label">Price</legend>
        <div className="plp-price-inputs">
          <label>
            <span>Min (₹)</span>
            <input
              type="number"
              min={priceBounds.min}
              max={safeMaximum}
              step="100"
              value={filters.minPrice}
              placeholder={String(priceBounds.min)}
              onChange={(event) => onChange({ ...filters, minPrice: event.target.value })}
            />
          </label>
          <label>
            <span>Max (₹)</span>
            <input
              type="number"
              min={safeMinimum}
              max={priceBounds.max}
              step="100"
              value={filters.maxPrice}
              placeholder={String(priceBounds.max)}
              onChange={(event) => onChange({ ...filters, maxPrice: event.target.value })}
            />
          </label>
        </div>
        <div className="plp-range-controls">
          <label htmlFor={`${instanceId}-min-range`}>Minimum price</label>
          <input
            id={`${instanceId}-min-range`}
            type="range"
            min={priceBounds.min}
            max={sliderMax}
            step="100"
            value={Math.min(safeMinimum, sliderMax)}
            onChange={(event) =>
              onChange({ ...filters, minPrice: String(Math.min(Number(event.target.value), safeMaximum)) })
            }
          />
          <label htmlFor={`${instanceId}-max-range`}>Maximum price</label>
          <input
            id={`${instanceId}-max-range`}
            type="range"
            min={priceBounds.min}
            max={sliderMax}
            step="100"
            value={Math.min(safeMaximum, sliderMax)}
            onChange={(event) =>
              onChange({ ...filters, maxPrice: String(Math.max(Number(event.target.value), safeMinimum)) })
            }
          />
          <p className="plp-range-summary">₹{safeMinimum.toLocaleString('en-IN')} – ₹{safeMaximum.toLocaleString('en-IN')}</p>
        </div>
      </fieldset>

      {colors.length > 0 && (
        <fieldset className="plp-filter-section">
          <legend className="plp-filter-label">Color</legend>
          <div className="plp-color-options">
            {colors.map((color) => {
              const selected = filters.colors.includes(color);
              return (
                <button
                  type="button"
                  key={color}
                  className={`plp-color-option${selected ? ' is-selected' : ''}`}
                  aria-label={`${color}${selected ? ', selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => onChange({ ...filters, colors: toggleValue(filters.colors, color) })}
                >
                  <span className="plp-color-swatch" style={{ backgroundColor: colorValue(color) }} />
                  <span>{color}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset className="plp-filter-section">
          <legend className="plp-filter-label">Size</legend>
          <div className="plp-size-options">
            {sizes.map((size) => {
              const selected = filters.sizes.includes(size);
              return (
                <button
                  type="button"
                  key={size}
                  className={`plp-size-option${selected ? ' is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => onChange({ ...filters, sizes: toggleValue(filters.sizes, size) })}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="plp-filter-actions">
        <button type="button" className="plp-apply-button" onClick={onApply}>Apply filters</button>
        <button type="button" className="plp-reset-button" onClick={onClear}>Reset</button>
      </div>
    </div>
  );
}

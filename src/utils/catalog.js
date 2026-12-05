const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export const parseListValue = (value) => {
  if (Array.isArray(value)) {
    return value.flatMap(parseListValue).filter(Boolean);
  }

  if (value === null || value === undefined || value === '') {
    return [];
  }

  const text = String(value).trim();
  if (!text) {
    return [];
  }

  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return parsed.map((entry) => String(entry).trim()).filter(Boolean);
    }
  } catch (error) {
    // Plain text values are supported for older product records.
  }

  return text.split(/[|,]/).map((entry) => entry.trim()).filter(Boolean);
};

export const getProductColors = (product) => {
  const colors = parseListValue(product?.colors);
  return colors.length ? colors : parseListValue(product?.color);
};

export const getProductSizes = (product) => {
  const sizes = parseListValue(product?.sizes);
  return sizes.length ? sizes : parseListValue(product?.size_options);
};

export const parsePrice = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const normalized = String(value ?? '').replace(/[^\d.-]/g, '');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

export const formatPrice = (value) => {
  const price = parsePrice(value);
  return price === null ? 'Price on request' : currencyFormatter.format(price);
};

export const getPriceBounds = (products) => {
  const prices = products.map((product) => parsePrice(product.price)).filter((price) => price !== null);
  if (!prices.length) {
    return { min: 0, max: 0 };
  }

  return {
    min: Math.floor(Math.min(...prices)),
    max: Math.ceil(Math.max(...prices)),
  };
};

const compareByPrice = (first, second, direction) => {
  const firstPrice = parsePrice(first.price);
  const secondPrice = parsePrice(second.price);
  return ((firstPrice ?? 0) - (secondPrice ?? 0)) * direction;
};

export const filterAndSortProducts = (products, filters) => {
  const selectedColors = new Set(filters.colors || []);
  const selectedSizes = new Set(filters.sizes || []);
  const minPrice = filters.minPrice === '' || filters.minPrice == null
    ? null
    : Number(filters.minPrice);
  const maxPrice = filters.maxPrice === '' || filters.maxPrice == null
    ? null
    : Number(filters.maxPrice);

  const filtered = products.filter((product) => {
    if (product.status === false) {
      return false;
    }

    const price = parsePrice(product.price);
    if (price === null || (minPrice !== null && price < minPrice) || (maxPrice !== null && price > maxPrice)) {
      return false;
    }

    if (selectedColors.size && !getProductColors(product).some((color) => selectedColors.has(color))) {
      return false;
    }

    if (selectedSizes.size && !getProductSizes(product).some((size) => selectedSizes.has(size))) {
      return false;
    }

    return true;
  });

  switch (filters.sort) {
    case 'newest':
      return filtered.sort((first, second) =>
        new Date(second.created_at || 0).getTime() - new Date(first.created_at || 0).getTime()
      );
    case 'price-asc':
      return filtered.sort((first, second) => compareByPrice(first, second, 1));
    case 'price-desc':
      return filtered.sort((first, second) => compareByPrice(first, second, -1));
    case 'name':
      return filtered.sort((first, second) => first.name.localeCompare(second.name, undefined, { sensitivity: 'base' }));
    case 'featured':
    default:
      return filtered.sort((first, second) => Number(Boolean(second.is_new_arrival)) - Number(Boolean(first.is_new_arrival)));
  }
};

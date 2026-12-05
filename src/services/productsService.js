import { http } from '../utils/http';

const normalizeListResponse = (payload, resourceName) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.items)) {
    return payload.items;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.products)) {
    return payload.products;
  }

  throw new Error(`Unexpected ${resourceName} response`);
};

export const fetchProducts = async () => {
  const response = await http.get('/products');
  return normalizeListResponse(response, 'products');
};

export const fetchProductsByCategory = async (slug) => {
  const response = await http.get(`/cat/${encodeURIComponent(slug)}`);
  return normalizeListResponse(response, 'category products');
};

export const fetchCategories = async () => {
  const response = await http.get('/all_cat');
  return normalizeListResponse(response, 'categories');
};

export const fetchProductById = async (productId) => {
  const product = await http.get(`/get_product/${encodeURIComponent(productId)}`);
  if (!product || typeof product !== 'object' || Array.isArray(product)) {
    throw new Error('Unexpected product response');
  }
  return product;
};

export default fetchProducts;

import { http } from '../utils/http';
import { products as fallbackProducts } from '../data/products';

const normalizeProductsResponse = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }

  if (payload && Array.isArray(payload.products)) {
    return payload.products;
  }

  if (payload && Array.isArray(payload.items)) {
    return payload.items;
  }

  return fallbackProducts;
};

export const fetchProducts = async (params = {}) => {
  try {
    const response = await http.get('/products', { params });
    return normalizeProductsResponse(response);
  } catch (error) {
    try {
      const response = await http.get('/prodcuts', { params });
      return normalizeProductsResponse(response);
    } catch (fallbackError) {
      return fallbackProducts;
    }
  }
};

export default fetchProducts;

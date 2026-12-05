import axios from 'axios';
import { API_BASE_URL, JWT_STORAGE_KEY } from '../config/api';

const normalizeBaseUrl = (baseUrl) => baseUrl.replace(/\/+$/, '');

const getJwtToken = () => localStorage.getItem(JWT_STORAGE_KEY) || null;

const api = axios.create({
  baseURL: normalizeBaseUrl(API_BASE_URL),
  headers: {
    'Content-Type': 'application/json',
  },
});

const buildHeaders = (headers = {}, includeAuth = false) => {
  const nextHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (includeAuth) {
    const token = getJwtToken();
    if (token) {
      nextHeaders.Authorization = `Bearer ${token}`;
    }
  }

  return nextHeaders;
};

async function request(endpoint, { method = 'GET', body, headers, params, includeAuth = false, signal } = {}) {
  try {
    const response = await api.request({
      url: endpoint && endpoint.startsWith('http') ? endpoint : endpoint.startsWith('/') ? endpoint : `/${endpoint}`,
      method,
      headers: buildHeaders(headers, includeAuth),
      data: body,
      params,
      signal,
    });

    return response.data;
  } catch (error) {
    const responseData = error?.response?.data;
    const detail = responseData?.detail;
    const validationMessage = Array.isArray(detail)
      ? detail.map((issue) => issue?.msg).filter(Boolean).join('; ')
      : typeof detail === 'string'
        ? detail
        : '';
    const message = responseData?.message || validationMessage || error?.message || 'Request failed';
    throw new Error(message);
  }
}

export const http = {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
  request,
};

export default http;

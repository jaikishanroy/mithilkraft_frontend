export const ENVIRONMENT = (process.env.REACT_APP_ENV || 'local').toLowerCase();

export const API_BASE_URLS = {
  local: process.env.REACT_APP_LOCAL_BASE_URL || 'http://localhost:8000/',
  production: process.env.REACT_APP_PRODUCTION_BASE_URL || 'https://api.example.com/api',
};

export const API_BASE_URL =
  ENVIRONMENT === 'production' ? API_BASE_URLS.production : API_BASE_URLS.local;

export const JWT_STORAGE_KEY = 'jwt_token';

export const setApiBaseUrl = (environment) => {
  const normalizedEnvironment = (environment || 'local').toLowerCase();

  if (!API_BASE_URLS[normalizedEnvironment]) {
    throw new Error(`Unsupported environment: ${environment}`);
  }

  return API_BASE_URLS[normalizedEnvironment];
};

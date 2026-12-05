import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import CollectionsPage from './CollectionsPage';
import ProductPage from './ProductPage';
import {
  fetchCategories,
  fetchProductById,
  fetchProducts,
  fetchProductsByCategory,
} from '../services/productsService';
import { http } from '../utils/http';

jest.mock('../components/Header', () => () => <header />);
jest.mock('../components/Footer', () => () => <footer />);
jest.mock('../services/productsService', () => ({
  fetchCategories: jest.fn(),
  fetchProductById: jest.fn(),
  fetchProducts: jest.fn(),
  fetchProductsByCategory: jest.fn(),
}));
jest.mock('../utils/http', () => ({
  http: {
    post: jest.fn(),
  },
}));

const products = Array.from({ length: 13 }, (_, index) => {
  const productNumber = index + 1;
  return {
    id: productNumber,
    name: `Product ${String(productNumber).padStart(2, '0')}`,
    price: 1000 + index * 100,
    category_id: 1,
    category_name: 'Sarees',
    cat_image: '',
    status: true,
    colors: productNumber % 2 === 0 ? ['Maroon'] : ['Blue'],
    sizes: productNumber % 3 === 0 ? ['Free Size'] : ['S'],
    created_at: `2026-01-${String(productNumber).padStart(2, '0')}T00:00:00`,
  };
});

const categories = [
  { id: 1, name: 'Sarees', slug: 'sarees', description: 'Madhubani sarees', status: true },
];

const LocationSearch = () => <output data-testid="location-search">{useLocation().search}</output>;

const renderPage = (entry = '/collections') =>
  render(
    <MemoryRouter
      initialEntries={[entry]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <>
        <Routes>
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/products/:productId" element={<ProductPage />} />
        </Routes>
        <LocationSearch />
      </>
    </MemoryRouter>
  );

beforeEach(() => {
  fetchCategories.mockResolvedValue(categories);
  fetchProductById.mockResolvedValue({
    id: 1,
    name: 'Product 01',
    price: 1000,
    category_name: 'Sarees',
    status: true,
    images: [],
  });
  fetchProducts.mockResolvedValue(products);
  fetchProductsByCategory.mockResolvedValue(products);
  http.post.mockClear();
  http.post.mockResolvedValue({ ok: true });
});

test('combines category, price, color and size filters and reports active results', async () => {
  renderPage();
  await screen.findByText('13 pieces');

  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'sarees' } });
  fireEvent.change(screen.getByLabelText('Min (₹)'), { target: { value: '1200' } });
  fireEvent.change(screen.getByLabelText('Max (₹)'), { target: { value: '1800' } });
  fireEvent.click(screen.getByRole('button', { name: 'Maroon' }));
  fireEvent.click(screen.getByRole('button', { name: 'S' }));
  fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));

  await waitFor(() => expect(fetchProductsByCategory).toHaveBeenCalledWith('sarees'));
  expect(await screen.findByText('2 pieces')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View Product 04' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View Product 08' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'View Product 02' })).not.toBeInTheDocument();
  const search = new URLSearchParams(screen.getByTestId('location-search').textContent);
  expect(search.get('category')).toBe('sarees');
  expect(search.get('min')).toBe('1200');
  expect(search.get('max')).toBe('1800');
  expect(search.getAll('color')).toEqual(['Maroon']);
  expect(search.getAll('size')).toEqual(['S']);
});

test('sorts the fetched products and paginates without another catalog request', async () => {
  renderPage();
  await screen.findByText('13 pieces');

  fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'price-desc' } });
  expect(await screen.findByRole('link', { name: 'View Product 13' })).toBeInTheDocument();
  expect(fetchProducts).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByRole('link', { name: 'View Product 01' })).toBeInTheDocument();
  expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  expect(fetchProducts).toHaveBeenCalledTimes(1);
});

test('opens the existing product detail route with the API product identifier', async () => {
  renderPage();
  await screen.findByText('13 pieces');
  fireEvent.click(screen.getByRole('link', { name: 'View Product 01' }));

  expect(await screen.findByRole('heading', { name: 'Product 01' })).toBeInTheDocument();
  expect(fetchProductById).toHaveBeenCalledWith('1');
});

test('opens the mobile filter drawer and applies its selections', async () => {
  renderPage();
  await screen.findByText('13 pieces');
  fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

  const drawer = screen.getByRole('dialog', { name: 'Refine your selection' });
  fireEvent.click(within(drawer).getByRole('button', { name: 'Maroon' }));
  fireEvent.click(within(drawer).getByRole('button', { name: 'Apply filters' }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(await screen.findByText('6 pieces')).toBeInTheDocument();
});

test('switches product images with thumbnails and previous navigation', async () => {
  fetchProductById.mockResolvedValue({
    id: 1,
    name: 'Product 01',
    price: 1000,
    category_name: 'Sarees',
    status: true,
    images: [
      { thumbnail: '/first-thumb.jpg', large: '/first.jpg', original: '/first-original.jpg' },
      { thumbnail: '/second-thumb.jpg', large: '/second.jpg', original: '/second-original.jpg' },
    ],
  });
  renderPage('/products/1');

  await screen.findByRole('heading', { name: 'Product 01', level: 1 });
  expect(screen.getByRole('img', { name: 'Product 01, view 1' })).toHaveAttribute('src', '/first.jpg');

  fireEvent.click(screen.getByRole('button', { name: 'View product image 2' }));
  expect(screen.getByRole('img', { name: 'Product 01, view 2' })).toHaveAttribute('src', '/second.jpg');

  fireEvent.click(screen.getByRole('button', { name: 'Previous product image' }));
  expect(screen.getByRole('img', { name: 'Product 01, view 1' })).toHaveAttribute('src', '/first.jpg');
});

test('submits the enquiry with product identity and displays success only after the API resolves', async () => {
  renderPage('/products/1');
  await screen.findByRole('heading', { name: 'Product 01', level: 1 });
  fireEvent.click(screen.getByRole('button', { name: 'ENQUIRE ABOUT THIS PRODUCT' }));

  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'A customer' } });
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'customer@example.com' } });
  fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '9876543210' } });
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Please share more details.' } });
  fireEvent.submit(screen.getByRole('button', { name: 'SEND ENQUIRY' }).closest('form'));

  await screen.findByRole('heading', { name: 'Enquiry received' });
  await waitFor(() => expect(screen.getByRole('button', { name: 'Close' })).not.toBeDisabled());
  expect(screen.getByRole('dialog')).toHaveTextContent(/Your enquiry for\s*Product 01\s*has been sent/);
  expect(http.post).toHaveBeenCalledWith('/contact', expect.objectContaining({
    name: 'A customer',
    email: 'customer@example.com',
    phone: '9876543210',
    query: expect.stringContaining('Product 01 (ID: 1)'),
  }));
});

test('requires valid enquiry contact details before submitting', async () => {
  renderPage('/products/1');
  await screen.findByRole('heading', { name: 'Product 01', level: 1 });
  fireEvent.click(screen.getByRole('button', { name: 'ENQUIRE ABOUT THIS PRODUCT' }));
  const form = screen.getByRole('button', { name: 'SEND ENQUIRY' }).closest('form');

  expect(form.checkValidity()).toBe(false);
  expect(screen.getByLabelText('Your name')).toBeRequired();
  expect(screen.getByLabelText('Email address')).toBeRequired();
  expect(http.post).not.toHaveBeenCalled();
});

test('shows an API error instead of a false enquiry success', async () => {
  http.post.mockRejectedValue(new Error('Please try again later.'));
  renderPage('/products/1');
  await screen.findByRole('heading', { name: 'Product 01', level: 1 });
  fireEvent.click(screen.getByRole('button', { name: 'ENQUIRE ABOUT THIS PRODUCT' }));
  fireEvent.submit(screen.getByRole('button', { name: 'SEND ENQUIRY' }).closest('form'));

  expect(await screen.findByRole('alert')).toHaveTextContent('Please try again later.');
  await waitFor(() => expect(screen.getByRole('button', { name: 'SEND ENQUIRY' })).not.toBeDisabled());
  expect(screen.queryByText(/Your enquiry for Product 01 has been sent/)).not.toBeInTheDocument();
});

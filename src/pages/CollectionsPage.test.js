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

jest.mock('../components/Header', () => () => <header />);
jest.mock('../components/Footer', () => () => <footer />);
jest.mock('../services/productsService', () => ({
  fetchCategories: jest.fn(),
  fetchProductById: jest.fn(),
  fetchProducts: jest.fn(),
  fetchProductsByCategory: jest.fn(),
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

import { filterAndSortProducts, parseListValue } from './catalog';

const products = [
  {
    id: 1,
    name: 'Saree B',
    price: 2500,
    colors: ['Maroon', 'Ivory'],
    sizes: ['Free Size'],
    created_at: '2026-01-02T00:00:00',
  },
  {
    id: 2,
    name: 'Saree A',
    price: 1800,
    colors: ['Blue'],
    sizes: ['M', 'L'],
    created_at: '2026-02-02T00:00:00',
    is_new_arrival: true,
  },
  {
    id: 3,
    name: 'Saree C',
    price: 3200,
    colors: ['Maroon'],
    sizes: ['L'],
    created_at: '2026-03-02T00:00:00',
    status: false,
  },
];

test('combines price, color and size filters and excludes inactive products', () => {
  const result = filterAndSortProducts(products, {
    minPrice: '2000',
    maxPrice: '3000',
    colors: ['Maroon'],
    sizes: ['Free Size'],
    sort: 'featured',
  });

  expect(result.map((product) => product.id)).toEqual([1]);
});

test('sorts the filtered dataset by price, name and creation date', () => {
  expect(filterAndSortProducts(products, { sort: 'price-asc' }).map((product) => product.id))
    .toEqual([2, 1]);
  expect(filterAndSortProducts(products, { sort: 'name' }).map((product) => product.name))
    .toEqual(['Saree A', 'Saree B']);
  expect(filterAndSortProducts(products, { sort: 'newest' }).map((product) => product.id))
    .toEqual([2, 1]);
});

test('normalizes array, JSON and comma-separated facet values', () => {
  expect(parseListValue(['M', 'L'])).toEqual(['M', 'L']);
  expect(parseListValue('["M","L"]')).toEqual(['M', 'L']);
  expect(parseListValue('M, L')).toEqual(['M', 'L']);
});

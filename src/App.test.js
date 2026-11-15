import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Header from './components/Header';

test('mobile menu overlay toggles open and closed', async () => {
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>
  );

  const menuToggle = screen.getByRole('button', { name: /toggle menu/i });
  const overlay = document.getElementById('mobileOverlay');
  const mobileNav = document.getElementById('mobileNav');

  expect(overlay).not.toHaveClass('active');
  expect(mobileNav).not.toHaveClass('active');

  await userEvent.click(menuToggle);

  expect(overlay).toHaveClass('active');
  expect(mobileNav).toHaveClass('active');

  await userEvent.click(menuToggle);

  expect(overlay).not.toHaveClass('active');
  expect(mobileNav).not.toHaveClass('active');
});

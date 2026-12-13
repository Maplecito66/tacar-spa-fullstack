import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Blogs from '../../pages/cliente/Blogs';
import { BLOGS_LANZAMIENTOS } from '../../data/blogsData';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>
}));

test('renderiza el listado de publicaciones desde blogsData', () => {
  render(<Blogs />);

  expect(screen.getByText(/BLOG & NUEVOS DESARROLLOS/i)).toBeInTheDocument();
  expect(screen.getByText(BLOGS_LANZAMIENTOS[0].titulo)).toBeInTheDocument();
});
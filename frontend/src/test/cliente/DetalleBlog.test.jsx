import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import DetalleBlog from '../../pages/cliente/DetalleBlog';
import { BLOGS_LANZAMIENTOS } from '../../data/blogsData';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useParams: () => ({ slug: BLOGS_LANZAMIENTOS[0].slug }),
  useNavigate: () => vi.fn()
}));

test('muestra el detalle técnico del artículo según el slug de la URL', () => {
  const primerPost = BLOGS_LANZAMIENTOS[0];

  render(<DetalleBlog />);

  expect(screen.getByRole('heading', { name: primerPost.titulo })).toBeInTheDocument();
  expect(screen.getByText(/Especificaciones Técnicas Destacadas/i)).toBeInTheDocument();
});
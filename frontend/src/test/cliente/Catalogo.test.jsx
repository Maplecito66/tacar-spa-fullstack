import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import Catalogo from '../../pages/cliente/Catalogo';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  useNavigate: () => vi.fn()
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ usuario: null }) }));
vi.mock('../../context/CartContext', () => ({ useCart: () => ({ agregarAlCarrito: vi.fn() }) }));

test('carga y muestra los servicios y categorías simulados del backend', async () => {
  apiFetch.mockImplementation((url) => {
    if (url === '/servicios') {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            id: 10,
            nombre: 'Mesa Industrial Roble',
            descripcion: 'Fierro y madera',
            precioBase: 250000,
            activo: true,
            categoria: { nombre: 'Muebles' }
          }
        ]
      });
    }
    return Promise.resolve({
      ok: true,
      json: async () => [{ id: 1, nombre: 'Muebles' }]
    });
  });

  render(<Catalogo />);

  await waitFor(() => {
    expect(screen.getByText('Mesa Industrial Roble')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Muebles' })).toBeInTheDocument();
  });
});
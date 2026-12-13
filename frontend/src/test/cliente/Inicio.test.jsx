import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import Inicio from '../../pages/cliente/Inicio';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  MemoryRouter: ({ children }) => <div>{children}</div>,
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useNavigate: () => vi.fn()
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

test('muestra el servicio destacado y las líneas de taller desde el backend', async () => {
  apiFetch.mockImplementation((url) => {
    if (url === '/servicios') {
      return Promise.resolve({
        ok: true,
        json: async () => [{ id: 1, nombre: 'Portón Láser Premium', imagenUrl: '/img/porton.jpg' }]
      });
    }
    return Promise.resolve({
      ok: true,
      json: async () => [
        { id: 1, nombre: 'Estructuras CNC', descripcion: 'Acero a medida' },
        { id: 2, nombre: 'Mobiliario', descripcion: 'Fierro y madera' }
      ]
    });
  });

  render(<Inicio />);

  await waitFor(() => {
    expect(screen.getByText('Portón Láser Premium')).toBeInTheDocument();
    expect(screen.getByText('Estructuras CNC')).toBeInTheDocument();
    expect(screen.getByText('Mobiliario')).toBeInTheDocument();
  });
});
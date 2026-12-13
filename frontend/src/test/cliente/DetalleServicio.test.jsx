import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import DetalleServicio from '../../pages/cliente/DetalleServicio';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useParams: () => ({ id: '5' }),
  useNavigate: () => vi.fn()
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));
vi.mock('../../context/CartContext', () => ({ useCart: () => ({ agregarAlCarrito: vi.fn() }) }));

test('carga y muestra la ficha técnica del servicio desde el backend', async () => {
  apiFetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      id: 5,
      nombre: 'Escalera Caracol Acero',
      descripcion: 'Estructura reforzada con peldaños antideslizantes.',
      precioBase: 890000,
      esCotizable: false,
      unidadCobro: 'Unidad',
      categoria: { nombreCategoria: 'Escaleras' }
    })
  });

  render(<DetalleServicio />);

  await waitFor(() => {
    expect(screen.getByText('Escalera Caracol Acero')).toBeInTheDocument();
    expect(screen.getByText(/Estructura reforzada/i)).toBeInTheDocument();
  });
});
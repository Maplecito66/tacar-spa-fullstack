import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import RetornoWebpay from '../../pages/cliente/RetornoWebpay';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useSearchParams: () => [new URLSearchParams('token_ws=token_valido'), vi.fn()]
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ usuario: { nombre: 'Cliente' } }) }));
vi.mock('../../context/CartContext', () => ({ useCart: () => ({ vaciarCarrito: vi.fn() }) }));
vi.mock('../../utils/generarBoletaPdf', () => ({ generarBoletaPdf: vi.fn() }));

test('confirma el pago con el backend y muestra comprobante aprobado', async () => {
  apiFetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      estado: 'APROBADO',
      buyOrder: 'ORD-999',
      monto: 150000,
      codigoAutorizacion: '123456'
    })
  });

  render(<RetornoWebpay />);

  await waitFor(() => {
    expect(screen.getByText(/¡GRACIAS POR TU COMPRA EN TACAR SPA!/i)).toBeInTheDocument();
    expect(screen.getByText('ORD-999')).toBeInTheDocument();
  });
});
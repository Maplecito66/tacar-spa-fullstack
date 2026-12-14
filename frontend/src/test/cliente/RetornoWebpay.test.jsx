import { render, screen, waitFor } from '@testing-library/react';
import { vi, test, expect, beforeEach } from 'vitest';
import RetornoWebpay from '../../pages/cliente/RetornoWebpay';
import { apiFetch } from '../../service/api';

const vaciarCarritoMock = vi.fn().mockResolvedValue(undefined);

vi.mock('react-router-dom', () => ({
  useSearchParams: () => [new URLSearchParams('token_ws=token_aprobado_99')]
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ usuario: { id: 1, nombre: 'María López' } })
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => ({ vaciarCarrito: vaciarCarritoMock })
}));

vi.mock('../../components/cliente/atoms/Boton', () => ({
  default: ({ children, onClick, to, type = 'button' }) =>
    to ? <a href={to}>{children}</a> : <button type={type} onClick={onClick}>{children}</button>
}));

vi.mock('../../components/cliente/atoms/Etiqueta', () => ({
  default: ({ children }) => <span>{children}</span>
}));

beforeEach(() => {
  vi.clearAllMocks();
});

test('confirma el token_ws en /webpay/confirmar, muestra pago aprobado y vacía el carrito', async () => {
  apiFetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      estado: 'APROBADO',
      buyOrder: 'ORD-55-1234',
      monto: 180000,
      codigoAutorizacion: '123456',
      ultimosDigitosTarjeta: '6623'
    })
  });

  render(<RetornoWebpay />);

  await waitFor(() => {
    expect(apiFetch).toHaveBeenCalledWith(
      '/webpay/confirmar',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ token_ws: 'token_aprobado_99' })
      })
    );
  });

  expect(await screen.findByText(/PAGO APROBADO/i)).toBeInTheDocument();
  expect(screen.getByText(/ORD-55-1234/i)).toBeInTheDocument();
  expect(vaciarCarritoMock).toHaveBeenCalledTimes(1);
});

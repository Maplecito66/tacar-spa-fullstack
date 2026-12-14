import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, test, expect, beforeEach } from 'vitest';
import Comprar from '../../pages/cliente/Comprar';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useNavigate: () => vi.fn()
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    usuario: {
      id: 1,
      nombre: 'María López',
      direccion: 'Av. Pajaritos 123',
      comuna: 'Maipú',
      telefono: '+56911112222'
    }
  })
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => ({
    itemsCarrito: [{ id: 2, nombre: 'Escritorio Acero', precio: 180000, cantidad: 1 }],
    obtenerSubtotal: () => 180000,
    cargandoCarrito: false
  })
}));

beforeEach(() => {
  vi.clearAllMocks();
});

test('crea la orden y solicita url y token a /webpay/iniciar al enviar el pago', async () => {
  const submitSpy = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});

  apiFetch
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 55 })
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        url: 'https://webpay3gint.transbank.cl/webpayserver/initTransaction',
        token: 'token_prueba_55'
      })
    });

  render(<Comprar />);

  const botonPagar = screen.getByRole('button', { name: /Pagar Ahora con Webpay Plus/i });
  fireEvent.click(botonPagar);

  await waitFor(() => {
    expect(apiFetch).toHaveBeenCalledTimes(2);
  });

  expect(apiFetch).toHaveBeenNthCalledWith(
    1,
    '/ordenes',
    expect.objectContaining({ method: 'POST' })
  );

  expect(apiFetch).toHaveBeenNthCalledWith(
    2,
    '/webpay/iniciar',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ tipo: 'ORDEN', idReferencia: 55 })
    })
  );

  expect(submitSpy).toHaveBeenCalled();
  submitSpy.mockRestore();
});

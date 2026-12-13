import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Comprar from '../../pages/cliente/Comprar';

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

test('renderiza el checkout con los datos del usuario y el resumen de compra', () => {
  render(<Comprar />);

  expect(screen.getByText(/FINALIZAR COMPRA - WEBPAY PLUS/i)).toBeInTheDocument();
  expect(screen.getByDisplayValue('María López')).toBeInTheDocument();
  expect(screen.getByText(/Escritorio Acero/i)).toBeInTheDocument();
});
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Carrito from '../../pages/cliente/Carrito';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>,
  useNavigate: () => vi.fn()
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ usuario: { id: 1, nombre: 'Juan Pérez' } })
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => ({
    itemsCarrito: [{ id: 1, nombre: 'Rack Industrial', precio: 150000, cantidad: 2 }],
    cargandoCarrito: false,
    actualizarCantidad: vi.fn(),
    eliminarDelCarrito: vi.fn(),
    limpiarCarrito: vi.fn(),
    obtenerSubtotal: () => 300000,
    obtenerTotalItems: () => 2
  })
}));

test('muestra los productos del carrito y el resumen del pedido', () => {
  render(<Carrito />);

  expect(screen.getByText('Rack Industrial')).toBeInTheDocument();
  expect(screen.getByText(/Productos \(2\)/i)).toBeInTheDocument();
  expect(screen.getByText(/Continuar al Pago Webpay/i)).toBeInTheDocument();
});
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Login from '../../pages/cliente/Login';

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>
}));

vi.mock('@react-oauth/google', () => ({ GoogleLogin: () => <button>Google Mock</button> }));
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ iniciarSesion: vi.fn(), iniciarSesionGoogle: vi.fn() })
}));

test('renderiza el formulario de inicio de sesión correctamente', () => {
  render(<Login />);

  expect(screen.getByRole('heading', { name: /INICIAR SESIÓN/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/Correo Electrónico/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Ingresar a mi Cuenta/i })).toBeInTheDocument();
});
import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import Registro from '../../pages/cliente/Registro';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));
vi.mock('@react-oauth/google', () => ({ GoogleLogin: () => <button>Google Mock</button> }));
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ iniciarSesionGoogle: vi.fn(), registrarUsuario: vi.fn() })
}));

test('carga las regiones desde el backend en el formulario de registro', async () => {
  apiFetch.mockResolvedValue({
    ok: true,
    json: async () => [{ idRegion: 13, nombreRegion: 'Región Metropolitana de Santiago' }]
  });

  render(<Registro />);

  await waitFor(() => {
    expect(screen.getByRole('option', { name: 'Región Metropolitana de Santiago' })).toBeInTheDocument();
  });
});
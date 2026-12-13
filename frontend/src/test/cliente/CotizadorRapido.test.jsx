import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import CotizadorRapido from '../../pages/cliente/CotizadorRapido';
import { apiFetch } from '../../service/api';

vi.mock('react-router-dom', () => ({
  useSearchParams: () => [new URLSearchParams(), vi.fn()]
}));

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ usuario: null }) }));

test('carga las comunas desde el backend en el configurador de cotización', async () => {
  apiFetch.mockResolvedValue({
    ok: true,
    json: async () => [
      { idComuna: 1, nombreComuna: 'Providencia' },
      { idComuna: 2, nombreComuna: 'La Florida' }
    ]
  });

  render(<CotizadorRapido />);

  await waitFor(() => {
    expect(screen.getByRole('option', { name: 'Providencia' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'La Florida' })).toBeInTheDocument();
  });
});
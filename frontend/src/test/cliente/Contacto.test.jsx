import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Contacto from '../../pages/cliente/Contacto';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ usuario: null }) }));

test('muestra los canales de contacto y el formulario de consulta', () => {
  render(<Contacto />);

  expect(screen.getByRole('heading', { name: /CONTÁCTANOS/i })).toBeInTheDocument();
  expect(screen.getByText('+56 9 3214 7684')).toBeInTheDocument();
  expect(screen.getByText(/ENVÍANOS TU CONSULTA DIRECTA/i)).toBeInTheDocument();
});
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Nosotros from '../../pages/cliente/Nosotros';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }) => <a href={to} className={className}>{children}</a>
}));

test('renderiza la historia, misión, visión y valores de TACAR SpA', () => {
  render(<Nosotros />);

  expect(screen.getByText(/NUESTRA HISTORIA/i)).toBeInTheDocument();
  expect(screen.getByText(/01 · MISIÓN/i)).toBeInTheDocument();
  expect(screen.getByText(/02 · VISIÓN/i)).toBeInTheDocument();
  expect(screen.getByText(/NUESTROS VALORES/i)).toBeInTheDocument();
});
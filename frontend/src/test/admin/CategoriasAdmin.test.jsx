import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import CategoriasAdmin from '../../pages/admin/CategoriasAdmin';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

beforeEach(() => {
    apiFetch.mockResolvedValue({
        ok: true,
        json: async () => [
            { idCategoria: 1, nombreCategoria: 'Portones' },
            { idCategoria: 2, nombreCategoria: 'Rejas' }
        ]
    });
});

test('muestra las categorías registradas', async () => {
    render(<CategoriasAdmin />);

    expect(await screen.findByText('Portones')).toBeInTheDocument();
    expect(screen.getByText('Rejas')).toBeInTheDocument();
});

test('impide registrar una categoría repetida', async () => {
    render(<CategoriasAdmin />);

    await screen.findByText('Portones');

    fireEvent.change(screen.getByPlaceholderText('Ej. Portones'), {
        target: { value: 'Portones' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Ya existe una categoría con ese nombre.'))
        .toBeInTheDocument();
});
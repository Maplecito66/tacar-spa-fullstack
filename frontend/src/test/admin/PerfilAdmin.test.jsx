import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import PerfilAdmin from '../../pages/admin/PerfilAdmin';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({
        usuario: {
            id: 1,
            nombre: 'Administrador TACAR',
            email: 'admin@tacar.cl',
            esadmin: true
        },
        cerrarSesion: vi.fn()
    })
}));

test('muestra los datos del administrador', () => {
    render(<MemoryRouter><PerfilAdmin /></MemoryRouter>);

    expect(screen.getByLabelText('Nombre completo'))
        .toHaveValue('Administrador TACAR');

    expect(screen.getByDisplayValue('admin@tacar.cl'))
        .toBeInTheDocument();
});

test('impide guardar contraseñas diferentes', async () => {
    const { container } = render(
        <MemoryRouter><PerfilAdmin /></MemoryRouter>
    );

    fireEvent.change(container.querySelector('[name="password"]'), {
        target: { value: 'Prueba123' }
    });

    fireEvent.change(container.querySelector('[name="confirmarPassword"]'), {
        target: { value: 'Prueba456' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Las contraseñas no coinciden.'))
        .toBeInTheDocument();
});
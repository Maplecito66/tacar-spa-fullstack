import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import UsuariosAdmin from '../../pages/admin/UsuariosAdmin';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({
        usuario: { id: 1, esadmin: true }
    })
}));

beforeEach(() => {
    apiFetch.mockResolvedValue({
        ok: true,
        json: async () => [
            {
                id: 1,
                nombre: 'Administrador TACAR',
                email: 'admin@tacar.cl',
                esadmin: true
            },
            {
                id: 2,
                nombre: 'Carlos Pérez',
                email: 'carlos@ejemplo.cl',
                esadmin: false
            }
        ]
    });
});

test('muestra los usuarios y protege la cuenta administradora', async () => {
    render(<UsuariosAdmin />);

    expect(await screen.findByText('Administrador TACAR'))
        .toBeInTheDocument();

    expect(screen.getByText('Cuenta protegida')).toBeInTheDocument();
});

test('permite registrar un nuevo cliente', async () => {
    render(<UsuariosAdmin />);

    await screen.findByText('Carlos Pérez');

    fireEvent.click(screen.getByRole('button', { name: /Nuevo cliente/i }));

    const modal = await screen.findByRole('dialog');

    fireEvent.change(screen.getByLabelText('Nombre completo'), {
        target: { value: 'Cliente de prueba' }
    });

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
        target: { value: 'nuevo@ejemplo.cl' }
    });

    fireEvent.change(modal.querySelector('[name="password"]'), {
        target: { value: 'Prueba123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cliente' }));

    expect(await screen.findByText('Cliente creado correctamente.'))
        .toBeInTheDocument();

    expect(apiFetch).toHaveBeenCalledWith(
        '/usuarios',
        expect.objectContaining({ method: 'POST' })
    );
});
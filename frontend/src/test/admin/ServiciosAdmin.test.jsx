import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import ServiciosAdmin from '../../pages/admin/ServiciosAdmin';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

beforeEach(() => {
    apiFetch.mockImplementation(async (url) => ({
        ok: true,
        json: async () => url === '/categorias' ? [
            { idCategoria: 1, nombreCategoria: 'Portones' }
        ] : [
            {
                id: 1,
                nombre: 'Portón metálico',
                precioBase: 20000,
                unidadCobro: 'Unidad',
                esCotizable: false,
                categoria: {
                    idCategoria: 1,
                    nombreCategoria: 'Portones'
                }
            }
        ]
    }));
});

test('muestra los servicios registrados', async () => {
    render(<ServiciosAdmin />);

    expect(await screen.findByText('Portón metálico'))
        .toBeInTheDocument();
});

test('permite registrar un nuevo servicio', async () => {
    render(<ServiciosAdmin />);

    await screen.findByText('Portón metálico');

    fireEvent.click(screen.getByRole('button', { name: /Nuevo servicio/i }));

    const modal = await screen.findByRole('dialog');

    fireEvent.change(modal.querySelector('[name="nombre"]'), {
        target: { value: 'Reja metálica' }
    });

    fireEvent.change(modal.querySelector('[name="precioBase"]'), {
        target: { value: '15000' }
    });

    fireEvent.change(modal.querySelector('[name="categoriaId"]'), {
        target: { value: '1' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar servicio' }));

    expect(await screen.findByText('Servicio creado correctamente.'))
        .toBeInTheDocument();

    expect(apiFetch).toHaveBeenCalledWith(
        '/servicios',
        expect.objectContaining({ method: 'POST' })
    );
});
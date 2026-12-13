import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import Ordenes from '../../pages/admin/Ordenes';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

beforeEach(() => {
    apiFetch.mockImplementation(async (url) => ({
        ok: true,
        json: async () => url === '/ordenes' ? [
            {
                id: 1,
                usuario: { nombre: 'Carlos Pérez' },
                total: 20000,
                estadoOrden: { idEstado: 2, nombreEstado: 'PAGADO' }
            },
            {
                id: 2,
                usuario: { nombre: 'Daniela Soto' },
                total: 15000,
                estadoOrden: { idEstado: 7, nombreEstado: 'PAGO_RECHAZADO' }
            }
        ] : [
            { idEstado: 2, nombreEstado: 'PAGADO' },
            { idEstado: 7, nombreEstado: 'PAGO_RECHAZADO' }
        ]
    }));
});

test('muestra las órdenes y sus estados', async () => {
    render(<Ordenes />);

    const cliente = await screen.findByText('Daniela Soto');

    expect(cliente.closest('tr')).toHaveTextContent('PAGO RECHAZADO');
});

test('permite buscar órdenes por cliente', async () => {
    render(<Ordenes />);

    await screen.findByText('Carlos Pérez');

    fireEvent.change(
        screen.getByPlaceholderText('Buscar número de orden o cliente...'),
        { target: { value: 'Carlos' } }
    );

    expect(screen.getByText('Carlos Pérez')).toBeInTheDocument();
    expect(screen.queryByText('Daniela Soto')).not.toBeInTheDocument();
});
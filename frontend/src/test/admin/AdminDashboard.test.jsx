import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from '../../pages/admin/AdminDashboard';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

beforeEach(() => {
    apiFetch.mockImplementation(async (url) => ({
        ok: true,
        json: async () => url === '/ordenes' ? [
            {
                id: 1,
                total: 20000,
                estadoOrden: { nombreEstado: 'PAGADO' }
            },
            {
                id: 2,
                total: 10000,
                estadoOrden: { nombreEstado: 'PENDIENTE_PAGO' }
            }
        ] : []
    }));
});

test('muestra el resumen general', async () => {
    render(<MemoryRouter><AdminDashboard /></MemoryRouter>);

    expect(await screen.findByText('Monto de órdenes pagadas'))
        .toBeInTheDocument();
});

test('calcula solamente las órdenes pagadas', async () => {
    render(<MemoryRouter><AdminDashboard /></MemoryRouter>);

    const titulo = await screen.findByText('Monto de órdenes pagadas');

    expect(titulo.closest('.admin-card'))
        .toHaveTextContent('$20.000');
});
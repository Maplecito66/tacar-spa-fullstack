import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import ReportesAdmin from '../../pages/admin/ReportesAdmin';
import { apiFetch } from '../../service/api';

vi.mock('../../service/api', () => ({ apiFetch: vi.fn() }));

beforeEach(() => {
    apiFetch.mockImplementation(async (url) => ({
        ok: true,
        json: async () => {
            if (url === '/ordenes') {
                return [
                    {
                        id: 1,
                        usuario: { nombre: 'Cliente pagado' },
                        total: 20000,
                        estadoOrden: { nombreEstado: 'PAGADO' }
                    },
                    {
                        id: 2,
                        usuario: { nombre: 'Cliente pendiente' },
                        total: 15000,
                        estadoOrden: { nombreEstado: 'PENDIENTE_PAGO' }
                    }
                ];
            }

            if (url === '/detalle-ordenes/orden/1') {
                return [
                    {
                        id: 1,
                        servicio: { nombre: 'Portón metálico' },
                        cantidad: 2,
                        precioUnitario: 10000
                    }
                ];
            }

            return [];
        }
    }));
});

test('muestra solamente las ventas pagadas', async () => {
    render(<ReportesAdmin />);

    fireEvent.click(screen.getByRole('button', { name: 'Ventas' }));

    expect(await screen.findByText('Cliente pagado'))
        .toBeInTheDocument();

    expect(screen.queryByText('Cliente pendiente'))
        .not.toBeInTheDocument();
});

test('permite consultar el detalle de una venta', async () => {
    render(<ReportesAdmin />);

    fireEvent.click(screen.getByRole('button', { name: 'Ventas' }));

    await screen.findByText('Cliente pagado');

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalle' }));

    expect(await screen.findByText('Portón metálico'))
        .toBeInTheDocument();

    expect(screen.getByText('Servicios adquiridos')).toBeInTheDocument();
});